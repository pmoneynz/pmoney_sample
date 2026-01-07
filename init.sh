#!/bin/bash
# P-Money Sample - Dev Environment Setup
# Idempotent - safe to run multiple times

echo "Starting local server..."
python3 -m http.server 8080 &
sleep 2
echo "Server running at http://localhost:8080"
echo "Open in browser to test"
