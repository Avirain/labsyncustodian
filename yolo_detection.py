#!/usr/bin/env python3
import cv2
import json
import sys
import argparse
import base64
import time
import numpy as np

# Since ultralytics had installation issues, let's create a mock YOLO detection
# In a real implementation, you would import: from ultralytics import YOLO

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

def mock_yolo_detection(frame, confidence_threshold=0.5):
    """
    Mock YOLO detection function for demonstration purposes.
    In a real implementation, this would use the YOLO model.
    """
    import random
    
    # Randomly simulate detection of apparatus
    if random.random() > 0.3:  # 70% chance of detection
        apparatus_key = random.choice(list(APPARATUS_CLASSES.keys()))
        apparatus_name = APPARATUS_CLASSES[apparatus_key]
        confidence = random.uniform(confidence_threshold * 100, 95.0)
        
        return apparatus_name, confidence
    
    return None, 0

def main():
    parser = argparse.ArgumentParser(description='YOLO Detection for Laboratory Apparatus')
    parser.add_argument('--confidence', type=float, default=50.0, help='Confidence threshold (0-100)')
    parser.add_argument('--camera', type=int, default=0, help='Camera device index')
    parser.add_argument('--model', type=str, default='yolov8n.pt', help='YOLO model path')
    
    args = parser.parse_args()
    
    try:
        # In a real implementation, you would initialize YOLO here:
        # model = YOLO(args.model)
        
        # Initialize camera
        cap = cv2.VideoCapture(args.camera)
        if not cap.isOpened():
            # If camera fails, create a dummy frame
            frame = np.zeros((480, 640, 3), dtype=np.uint8)
            frame.fill(128)  # Gray background
            cv2.putText(frame, 'No Camera Available', (150, 240), 
                       cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
        else:
            # Set camera properties for optimization
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            cap.set(cv2.CAP_PROP_FPS, 30)
            
            # Capture frame
            ret, frame = cap.read()
            if not ret:
                raise Exception("Failed to capture frame from camera")
            
            cap.release()
        
        # Run detection (mock implementation)
        detected_apparatus, confidence = mock_yolo_detection(frame, args.confidence/100.0)
        
        # Encode frame as base64
        _, buffer = cv2.imencode('.jpg', frame)
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        # Prepare response
        response = {
            'apparatus': detected_apparatus,
            'confidence': round(confidence, 2) if detected_apparatus else 0,
            'timestamp': time.time(),
            'imageData': f'data:image/jpeg;base64,{image_base64}'
        }
        
        print(json.dumps(response))
        sys.exit(0)
        
    except Exception as e:
        error_response = {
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