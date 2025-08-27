#!/bin/bash

echo "========================================"
echo "   GeoRutas Optimas - Instalacion"
echo "========================================"
echo

echo "Instalando dependencias del backend..."
npm install

echo
echo "Instalando dependencias del frontend..."
cd frontend
npm install
cd ..

echo
echo "========================================"
echo "   Instalacion Completada!"
echo "========================================"
echo
echo "Para ejecutar la aplicacion:"
echo
echo "1. Terminal 1 (Backend):"
echo "   npm run dev"
echo
echo "2. Terminal 2 (Frontend):"
echo "   cd frontend"
echo "   npm start"
echo
echo "3. Abrir navegador en:"
echo "   http://localhost:3000"
echo 