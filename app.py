from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_cors import CORS
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Text
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel, ValidationError
from datetime import datetime
import os
import json
import subprocess
import sys
from typing import Optional, List
import uuid

app = Flask(__name__, template_folder='templates', static_folder='static')
CORS(app)

# Database setup
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://username:password@localhost/database')
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class Student(Base):
    __tablename__ = "students"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lrn = Column(Text, nullable=False, unique=True)
    firstName = Column('first_name', Text, nullable=False)
    lastName = Column('last_name', Text, nullable=False)
    name = Column(Text, nullable=False)
    status = Column(Text, nullable=False, default="Returned")
    apparatus = Column(Text)
    borrowedAt = Column('borrowed_at', DateTime)
    returnedAt = Column('returned_at', DateTime)

class DetectionLog(Base):
    __tablename__ = "detection_logs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    apparatus = Column(Text, nullable=False)
    confidence = Column(Integer, nullable=False)
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow)
    imageData = Column('image_data', Text)

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    studentId = Column('student_id', String, nullable=False)
    apparatus = Column(Text, nullable=False)
    type = Column(Text, nullable=False)
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow)
    detectionId = Column('detection_id', String)

# Create tables
Base.metadata.create_all(bind=engine)

# Pydantic models for validation
class StudentCreate(BaseModel):
    lrn: str
    firstName: str
    lastName: str
    name: str
    status: str = "Returned"
    apparatus: Optional[str] = None

class DetectionLogCreate(BaseModel):
    apparatus: str
    confidence: int
    imageData: Optional[str] = None

class TransactionCreate(BaseModel):
    studentId: str
    apparatus: str
    type: str
    detectionId: Optional[str] = None

# Apparatus list
APPARATUS_LIST = [
    "Microscope",
    "Test Tube", 
    "Beaker",
    "Voltmeter",
    "Thermometer",
    "Flask",
    "Bunsen Burner",
    "Pipette",
    "Petri Dish",
    "Graduated Cylinder"
]

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# API Routes
@app.route('/api/students', methods=['GET'])
def get_students():
    db = next(get_db())
    students = db.query(Student).all()
    return jsonify([{
        'id': s.id,
        'lrn': s.lrn,
        'firstName': s.firstName,
        'lastName': s.lastName,
        'name': s.name,
        'status': s.status,
        'apparatus': s.apparatus,
        'borrowedAt': s.borrowedAt.isoformat() if s.borrowedAt is not None else None,
        'returnedAt': s.returnedAt.isoformat() if s.returnedAt is not None else None
    } for s in students])

@app.route('/api/students', methods=['POST'])
def create_student():
    try:
        request_data = request.json or {}
        data = StudentCreate(**request_data)
        db = next(get_db())
        
        new_student = Student(
            lrn=data.lrn,
            firstName=data.firstName,
            lastName=data.lastName,
            name=data.name,
            status=data.status,
            apparatus=data.apparatus
        )
        
        db.add(new_student)
        db.commit()
        db.refresh(new_student)
        
        return jsonify({'message': 'Student created successfully', 'id': new_student.id}), 201
    except ValidationError as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    print(f"Attempting to delete student with ID: {student_id}")
    db = next(get_db())
    student = db.query(Student).filter(Student.id == student_id).first()
    
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    
    db.delete(student)
    db.commit()
    print(f"Delete result: True")
    
    return jsonify({'message': 'Student deleted successfully'})

@app.route('/api/detection-logs', methods=['GET'])
def get_detection_logs():
    db = next(get_db())
    logs = db.query(DetectionLog).order_by(DetectionLog.timestamp.desc()).all()
    return jsonify([{
        'id': l.id,
        'apparatus': l.apparatus,
        'confidence': l.confidence,
        'timestamp': l.timestamp.isoformat(),
        'imageData': l.imageData
    } for l in logs])

@app.route('/api/detection-logs', methods=['POST'])
def create_detection_log():
    try:
        request_data = request.json or {}
        data = DetectionLogCreate(**request_data)
        db = next(get_db())
        
        new_log = DetectionLog(
            apparatus=data.apparatus,
            confidence=data.confidence,
            imageData=data.imageData
        )
        
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        
        return jsonify({'message': 'Detection log created successfully', 'id': new_log.id}), 201
    except ValidationError as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    db = next(get_db())
    transactions = db.query(Transaction).order_by(Transaction.timestamp.desc()).all()
    return jsonify([{
        'id': t.id,
        'studentId': t.studentId,
        'apparatus': t.apparatus,
        'type': t.type,
        'timestamp': t.timestamp.isoformat(),
        'detectionId': t.detectionId
    } for t in transactions])

@app.route('/api/detect', methods=['POST'])
def detect_apparatus():
    """Trigger YOLO detection"""
    request_data = request.json or {}
    confidence = request_data.get('confidence', 50.0)
    camera_index = request_data.get('camera', 0)
    
    try:
        # Run YOLO detection script
        result = subprocess.run([
            sys.executable, 'yolo_detection.py',
            '--confidence', str(confidence),
            '--camera', str(camera_index)
        ], capture_output=True, text=True, timeout=30)
        
        if result.returncode == 0:
            detection_data = json.loads(result.stdout)
            
            # Save detection to database if apparatus detected
            if detection_data.get('apparatus'):
                db = next(get_db())
                new_log = DetectionLog(
                    apparatus=detection_data['apparatus'],
                    confidence=int(detection_data['confidence']),
                    imageData=detection_data.get('imageData')
                )
                db.add(new_log)
                db.commit()
                db.refresh(new_log)
                detection_data['id'] = new_log.id
            
            return jsonify(detection_data)
        else:
            return jsonify({'error': 'Detection failed', 'details': result.stderr}), 500
            
    except subprocess.TimeoutExpired:
        return jsonify({'error': 'Detection timeout'}), 408
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get system statistics"""
    db = next(get_db())
    
    total_students = db.query(Student).count()
    borrowed_count = db.query(Student).filter(Student.status == "Borrowed").count()
    returned_count = db.query(Student).filter(Student.status == "Returned").count()
    total_detections = db.query(DetectionLog).count()
    
    return jsonify({
        'totalStudents': total_students,
        'borrowedCount': borrowed_count,
        'returnedCount': returned_count,
        'totalDetections': total_detections
    })

@app.route('/')
def index():
    """Serve the main application page"""
    return render_template('index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    return send_from_directory('static', path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)