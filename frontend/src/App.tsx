import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.tsx';
import RouteOptimizer from './pages/RouteOptimizer.tsx';
import './index.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          {/* Redirigir la ruta raíz al optimizador de rutas */}
          <Route path="/" element={<Navigate to="/route-optimizer" replace />} />
          <Route path="/route-optimizer" element={<RouteOptimizer />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 