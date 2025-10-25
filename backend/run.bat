@echo off
REM HTML Reader Backend Start Script for Windows

echo Starting HTML Reader Backend...

REM Check if virtual environment exists
if not exist "venv" (
    echo Virtual environment not found. Creating one...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate

REM Install/update dependencies
echo Installing dependencies...
pip install -r requirements.txt

REM Create data directory if it doesn't exist
if not exist "data" mkdir data

REM Check if .env exists
if not exist ".env" (
    echo Warning: .env file not found. Using default configuration.
    echo Copy ..\.env.example to .env and configure as needed.
)

REM Start the Flask server
echo Starting Flask server on http://localhost:5000
python app.py

pause
