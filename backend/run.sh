#!/bin/bash

# HTML Reader Backend Start Script

echo "Starting HTML Reader Backend..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating one..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Create data directory if it doesn't exist
mkdir -p data

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found. Using default configuration."
    echo "Copy ../.env.example to .env and configure as needed."
fi

# Start the Flask server
echo "Starting Flask server on http://localhost:5000"
python app.py
