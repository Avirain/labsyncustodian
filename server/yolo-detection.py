#!/usr/bin/env python3
import cv2
import json
import sys
import argparse
import base64
import time
from ultralytics import YOLO
import numpy as np

# Laboratory apparatus classes that YOLO can detect
APPARATUS_CLASSES = {
    'microscope': 'Microscope',
    'test_tube': 'Test Tube',
    'beaker': 'Beaker',
    'flask': 'Flask',
    'thermometer': 'Thermometer',
    'pipette': 'Pipette',
    'petri_dish': 'Petri Dish',
    'graduated_cylinder': 'Graduated Cylinder',
    'bunsen_burner': 'Bunsen Burner',
    'voltmeter': 'Voltmeter'
}

def main():
    parser = argparse.ArgumentParser(description='YOLO Detection for Laboratory Apparatus')
    parser.add_argument('--confidence', type=float, default=50.0, help='Confidence threshold (0-100)')
    parser.add_argument('--camera', type=int, default=0, help='Camera device index')
    parser.add_argument('--model', type=str, default='yolov8n.pt', help='YOLO model path')
    
    args = parser.parse_args()
    
    try:
        # Initialize YOLO model
        model = YOLO(args.model)
        
        # Initialize camera
        cap = cv2.VideoCapture(args.camera)
        if not cap.isOpened():
            raise Exception("Failed to open camera")
        
        # Set camera properties for Raspberry Pi optimization
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        cap.set(cv2.CAP_PROP_FPS, 30)
        
        # Capture frame
        ret, frame = cap.read()
        if not ret:
            raise Exception("Failed to capture frame from camera")
        
        # Run YOLO detection
        results = model(frame, conf=args.confidence/100.0)
        
        detected_apparatus = None
        max_confidence = 0
        
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    confidence = float(box.conf[0]) * 100
                    class_id = int(box.cls[0])
                    class_name = model.names[class_id].lower()
                    
                    # Check if detected object is laboratory apparatus
                    for apparatus_key, apparatus_name in APPARATUS_CLASSES.items():
                        if apparatus_key in class_name or class_name in apparatus_key:
                            if confidence > max_confidence:
                                max_confidence = confidence
                                detected_apparatus = apparatus_name
                            break
        
        # Encode image to base64
        _, buffer = cv2.imencode('.jpg', frame)
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        # Prepare response
        response = {
            'detected': detected_apparatus is not None,
            'apparatus': detected_apparatus,
            'confidence': int(max_confidence) if detected_apparatus else 0,
            'timestamp': time.time(),
            'imageData': image_base64
        }
        
        # Clean up
        cap.release()
        
        # Output JSON result
        print(json.dumps(response))
        
    except Exception as e:
        # Output error as JSON
        error_response = {
            'detected': False,
            'apparatus': None,
            'confidence': 0,
            'error': str(e),
            'timestamp': time.time(),
            'imageData': None
        }
        print(json.dumps(error_response))
        sys.exit(1)

if __name__ == "__main__":
    main()
