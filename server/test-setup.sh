#!/bin/bash

echo "=== Testing Server Setup ==="
echo ""

echo "1. Checking if uploads directory exists..."
if [ -d "uploads/thumbnails" ]; then
    echo "✅ uploads/thumbnails directory exists"
else
    echo "❌ uploads/thumbnails directory missing"
    echo "Creating directory..."
    mkdir -p uploads/thumbnails
    echo "✅ Directory created"
fi

echo ""
echo "2. Checking Node modules..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules exists"
else
    echo "❌ node_modules missing - run 'npm install'"
    exit 1
fi

echo ""
echo "3. Checking if multer is installed..."
if [ -d "node_modules/multer" ]; then
    echo "✅ multer is installed"
else
    echo "❌ multer not found - run 'npm install multer'"
    exit 1
fi

echo ""
echo "4. Checking config files..."
if [ -f "configs/multer.js" ]; then
    echo "✅ configs/multer.js exists"
else
    echo "❌ configs/multer.js missing"
    exit 1
fi

echo ""
echo "5. All checks passed! ✅"
echo ""
echo "Now restart your server:"
echo "  npm start"
echo ""
echo "Or use nodemon for auto-restart:"
echo "  npm install -g nodemon"
echo "  nodemon server.js"
