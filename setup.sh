#!/bin/bash
echo "================================"
echo "  Inkwell Blog Platform Setup"
echo "================================"
echo ""
echo "Installing backend dependencies..."
cd backend && npm install && cd ..
echo ""
echo "Installing frontend dependencies..."
cd frontend && npm install && cd ..
echo ""
echo "================================"
echo "Setup complete!"
echo ""
echo "To start the app:"
echo "  Terminal 1: cd backend && npm start"
echo "  Terminal 2: cd frontend && npm start"
echo "  Then visit: http://localhost:3000"
echo "================================"
