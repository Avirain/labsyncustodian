#!/usr/bin/env python3
"""
Startup script for Berry p-AI Laboratory System
"""
from app import app

if __name__ == '__main__':
    print("Starting Berry p-AI Laboratory System...")
    print("Server running on http://0.0.0.0:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)