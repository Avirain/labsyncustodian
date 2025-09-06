const { spawn } = require('child_process');
const path = require('path');

console.log('Starting Berry p-AI Laboratory System...');
console.log('Launching Python Flask server...');

// Start the Python Flask application
const pythonProcess = spawn('python', ['run.py'], {
    stdio: 'inherit',
    cwd: process.cwd()
});

pythonProcess.on('close', (code) => {
    console.log(`Python process exited with code ${code}`);
    process.exit(code);
});

pythonProcess.on('error', (error) => {
    console.error('Error starting Python application:', error);
    process.exit(1);
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('Shutting down...');
    pythonProcess.kill('SIGINT');
});

process.on('SIGTERM', () => {
    console.log('Shutting down...');
    pythonProcess.kill('SIGTERM');
});