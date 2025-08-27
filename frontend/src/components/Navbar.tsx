import React from 'react';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/route-optimizer" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">🗺️</span>
            </div>
            <span className="text-xl font-bold text-gray-900">
              GeoRutas Óptimas
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 