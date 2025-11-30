#!/bin/bash
echo "Starting Lead Mapper Development Server..."
echo ""
echo "Opening http://localhost:3000 in your browser..."
echo ""
open http://localhost:3000 || xdg-open http://localhost:3000
npm run dev
