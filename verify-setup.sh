#!/bin/bash

# Blue Iris Middleware Setup Verification Script
# This script checks if all components are properly configured

echo "================================================"
echo "Blue Iris Middleware v2.0 - Setup Verification"
echo "================================================"
echo ""

# Check if .env exists
if [ -f ".env" ]; then
    echo "✓ .env file found"
else
    echo "✗ .env file not found - copying from .env.example"
    cp .env.example .env
    echo "  → Please edit .env with your configuration"
fi

# Check if node_modules exists
if [ -d "node_modules" ]; then
    echo "✓ Dependencies installed"
else
    echo "✗ Dependencies not installed"
    echo "  → Run: npm install"
fi

# Check if Docker is installed
if command -v docker &> /dev/null; then
    echo "✓ Docker is installed"
else
    echo "✗ Docker not found"
    echo "  → Install Docker from: https://docs.docker.com/get-docker/"
fi

# Check if Docker Compose is installed
if command -v docker-compose &> /dev/null; then
    echo "✓ Docker Compose is installed"
else
    echo "✗ Docker Compose not found"
    echo "  → Install Docker Compose from: https://docs.docker.com/compose/install/"
fi

echo ""
echo "================================================"
echo "Project Structure:"
echo "================================================"
echo ""
tree -L 2 -I 'node_modules|doc-blueiris' 2>/dev/null || find . -maxdepth 2 -type d -not -path '*/node_modules/*' -not -path '*/\.*' | grep -v node_modules | sort

echo ""
echo "================================================"
echo "Quick Start Commands:"
echo "================================================"
echo ""
echo "Local Development:"
echo "  npm start"
echo ""
echo "Docker Deployment:"
echo "  docker-compose up -d"
echo ""
echo "View Logs:"
echo "  docker-compose logs -f"
echo ""
echo "Access API:"
echo "  http://localhost (via Nginx)"
echo "  http://localhost:3000 (direct)"
echo "  http://localhost/api-docs (Swagger)"
echo ""
echo "================================================"
