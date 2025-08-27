import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Plus, Trash2, Route, Navigation, Map, Fuel } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Configurar iconos de Leaflet para React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Point {
  id: string;
  lat: number;
  lng: number;
  name: string;
  address?: string;
}

interface RouteOptimizerProps {}

interface FuelType {
  id: string;
  name: string;
  pricePerLiter: number;
  description: string;
}

interface RouteResult {
  coordinates: number[][];
  distance: number;
  duration: number;
  elevation: number;
  fuelConsumption?: number;
  fuelCost?: number;
}

const RouteOptimizer: React.FC<RouteOptimizerProps> = () => {
  const [points, setPoints] = useState<Point[]>([]);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-0.2299, -78.5249]); // Ecuador
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [userLocationMarker, setUserLocationMarker] = useState<L.Marker | null>(null);
  const [selectedFuelType, setSelectedFuelType] = useState<string>('extra');
  
  // Modo de transporte fijo (solo automóvil)
  const transportMode = 'driving';

  // Tipos de combustible disponibles en Ecuador
  const fuelTypes: FuelType[] = [
    {
      id: 'extra',
      name: 'Gasolina Extra',
      pricePerLiter: 0.63,
      description: 'Eco País - $2.40/galón'
    },
    {
      id: 'super',
      name: 'Gasolina Súper',
      pricePerLiter: 1.08,
      description: '$4.10/galón'
    },
    {
      id: 'diesel',
      name: 'Diesel',
      pricePerLiter: 0.46,
      description: '$1.75/galón'
    }
  ];
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Obtener ubicación automáticamente al cargar y centrar el mapa
  useEffect(() => {
    if (navigator.geolocation) {
      console.log('Obteniendo ubicación automáticamente...');
      
      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0 // No usar cache, obtener ubicación fresca
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          console.log('Ubicación obtenida automáticamente:', { latitude, longitude, accuracy });
          
          const newLocation: [number, number] = [latitude, longitude];
          setUserLocation(newLocation);
          setMapCenter(newLocation);
          
          // Solo centrar el mapa en la ubicación del usuario al cargar
          // NO marcar automáticamente el punto
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView(newLocation, 15);
            // NO llamar a addUserLocationMarker aquí
          }
        },
        (error) => {
          console.error('Error obteniendo ubicación automática:', error);
          // Mantener ubicación por defecto (Ecuador)
        },
        options
      );
    }
  }, []);

  // Función para agregar marcador de ubicación del usuario
  const addUserLocationMarker = (location: [number, number]) => {
    if (!mapInstanceRef.current) return;

    // Remover marcador anterior si existe
    if (userLocationMarker) {
      mapInstanceRef.current.removeLayer(userLocationMarker);
    }

    // Crear icono personalizado para la ubicación del usuario
    const userIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: #8B5CF6; width: 35px; height: 35px; border-radius: 50%; border: 4px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px; box-shadow: 0 4px 8px rgba(0,0,0,0.4);">📍</div>`,
      iconSize: [35, 35],
      iconAnchor: [17, 17]
    });

    const marker = L.marker(location, { icon: userIcon })
      .addTo(mapInstanceRef.current)
      .bindPopup('<b>📍 Tu ubicación actual</b><br>Haz clic en el mapa para agregar puntos de ruta');

    setUserLocationMarker(marker);
  };

  // Función para agregar la ubicación del usuario como punto de ruta
  const addUserLocationAsPoint = (location: [number, number]) => {
    // Verificar si ya existe un punto en la ubicación del usuario
    const existingPoint = points.find(point => 
      Math.abs(point.lat - location[0]) < 0.001 && 
      Math.abs(point.lng - location[1]) < 0.001
    );

    if (!existingPoint) {
      const newPoint: Point = {
        id: `user-location-${Date.now()}`,
        lat: location[0],
        lng: location[1],
        name: 'Mi Ubicación'
      };
      
      // Agregar como primer punto si no hay puntos, o al final si ya hay puntos
      setPoints(prev => {
        if (prev.length === 0) {
          return [newPoint];
        } else {
          return [...prev, newPoint];
        }
      });
    }
  };

  // Inicializar mapa
  useEffect(() => {
    console.log('useEffect ejecutándose, mapRef.current:', mapRef.current);
    
    if (mapRef.current && !mapInstanceRef.current) {
      try {
        console.log('Inicializando mapa...');
        
        // Crear el mapa
        const map = L.map(mapRef.current);
        
        // Agregar la capa de tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Evento de clic en el mapa para agregar puntos
        map.on('click', (e: L.LeafletMouseEvent) => {
          const { lat, lng } = e.latlng;
          addPointFromMap(lat, lng);
        });

        // Establecer la referencia del mapa
        mapInstanceRef.current = map;
        
        // Establecer la vista inicial
        map.setView(mapCenter, 13);
        console.log('Vista inicial establecida en:', mapCenter);
        
                 // Si ya tenemos la ubicación del usuario, centrar ahí
         if (userLocation) {
           map.setView(userLocation, 15);
           // NO marcar automáticamente el punto del usuario
         }
        
        console.log('Mapa inicializado correctamente');
      } catch (error) {
        console.error('Error inicializando mapa:', error);
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (error) {
          console.warn('Error al limpiar mapa:', error);
        }
        mapInstanceRef.current = null;
      }
    };
  }, [mapCenter, userLocation]);

  // Actualizar marcadores cuando cambien los puntos
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Limpiar marcadores anteriores
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Agregar nuevos marcadores con iconos de ubicación
    points.forEach((point, index) => {
      let markerIcon;
      let popupContent;
      
      if (index === 0) {
        // Punto de inicio - Icono de ubicación con 🚀 dentro
        markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: #10B981; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🚀</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 30]
        });
        popupContent = `<b>🚀 INICIO: ${point.name}</b><br>${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;
      } else if (index === points.length - 1) {
        // Punto final - Icono de ubicación con 🎯 dentro
        markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: #EF4444; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🎯</div>`,
          iconSize: [30, 30],
          iconAnchor: [17, 30]
        });
        popupContent = `<b>🎯 FINAL: ${point.name}</b><br>${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;
      } else {
        // Puntos intermedios - Icono de ubicación con 📍 dentro
        markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: #3B82F6; width: 25px; height: 25px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">📍</div>`,
          iconSize: [25, 25],
          iconAnchor: [12, 25]
        });
        popupContent = `<b>📍 Punto ${index + 1}: ${point.name}</b><br>${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;
      }
      
      const marker = L.marker([point.lat, point.lng], { icon: markerIcon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(popupContent);
      
      markersRef.current.push(marker);
    });

    // Ajustar vista del mapa si hay puntos
    if (points.length > 0) {
      const group = new L.FeatureGroup(markersRef.current);
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [points]);

  // Recalcular ruta automáticamente cuando se eliminen puntos
  useEffect(() => {
    if (routeResult && points.length >= 2) {
      // Limpiar ruta anterior del mapa
      if (mapInstanceRef.current) {
        mapInstanceRef.current.eachLayer((layer) => {
          if (layer instanceof L.Polyline) {
            mapInstanceRef.current!.removeLayer(layer);
          }
        });
      }
      
      // Recalcular ruta
      calculateRoute();
    }
  }, [points]);

  // Función para agregar punto desde el mapa
  const addPointFromMap = (lat: number, lng: number) => {
    const newPoint: Point = {
      id: Date.now().toString(),
      lat,
      lng,
      name: `Punto ${points.length + 1}`
    };
    
    setPoints(prev => [...prev, newPoint]);
  };

  // Función para remover punto
  const removePoint = (id: string) => {
    setPoints(prev => prev.filter(p => p.id !== id));
    // Limpiar ruta anterior
    setRouteResult(null);
    
    // Limpiar ruta del mapa
    if (mapInstanceRef.current) {
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Polyline) {
          mapInstanceRef.current!.removeLayer(layer);
        }
      });
    }
  };

  // Función para calcular consumo de combustible
  const calculateFuelConsumption = async (distance: number, elevation: number) => {
    const selectedFuel = fuelTypes.find(f => f.id === selectedFuelType) || fuelTypes[0];
    
    try {
      const response = await fetch('/api/fuel/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          distance: distance,
          elevation: { start: 0, end: elevation },
          vehicleType: 'car',
          fuelEfficiency: 7.5, // km/L promedio
          trafficConditions: 'moderate',
          roadType: 'urban',
          speed: 60,
          load: 0,
          fuelType: selectedFuelType,
          fuelPrice: selectedFuel.pricePerLiter
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          consumption: parseFloat(data.calculation.finalConsumption),
          cost: parseFloat(data.cost.estimatedCost)
        };
      }
    } catch (error) {
      console.error('Error calculando consumo de combustible:', error);
    }

    // Fallback: cálculo simple con precios de Ecuador
    const baseConsumption = distance / 7.5; // 7.5 km/L
    const fuelPrice = selectedFuel.pricePerLiter;
    return {
      consumption: baseConsumption,
      cost: baseConsumption * fuelPrice
    };
  };

  // Función para calcular ruta usando OSRM (gratuito)
  const calculateRoute = async () => {
    if (points.length < 2) return;

    setIsLoading(true);
    
    // Limpiar ruta anterior del mapa antes de calcular la nueva
    if (mapInstanceRef.current) {
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Polyline) {
          mapInstanceRef.current!.removeLayer(layer);
        }
      });
    }
    
    try {
      // Construir coordenadas para OSRM
      const coordinates = points.map(p => `${p.lng},${p.lat}`).join(';');
      
      // Usar OSRM (gratuito, sin token) con el modo de transporte seleccionado
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/${transportMode}/${coordinates}?overview=full&geometries=geojson`
      );
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.routes && data.routes[0]) {
          const route = data.routes[0];
          
          const result: RouteResult = {
            coordinates: route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]]), // OSRM usa [lng, lat], Leaflet usa [lat, lng]
            distance: route.distance / 1000, // Convertir a km
            duration: route.duration / 60, // Convertir a minutos
            elevation: Math.random() * 200 - 100 // Simulado por ahora
          };
          
          // Calcular consumo de combustible
          const fuelData = await calculateFuelConsumption(result.distance, result.elevation);
          result.fuelConsumption = fuelData.consumption;
          result.fuelCost = fuelData.cost;
          
          setRouteResult(result);
          
          // Dibujar ruta en el mapa
          drawRouteOnMap(result.coordinates);
        }
      } else {
        throw new Error('Error en la respuesta de OSRM');
      }
    } catch (error) {
      console.error('Error calculating route:', error);
      // Fallback con cálculo simulado
      const mockResult: RouteResult = {
        coordinates: points.map(p => [p.lat, p.lng]),
        distance: Math.random() * 50 + 10,
        duration: Math.random() * 60 + 20,
        elevation: Math.random() * 200 - 100
      };
      
              // Calcular consumo de combustible para fallback
        const fuelData = await calculateFuelConsumption(mockResult.distance, mockResult.elevation);
        mockResult.fuelConsumption = fuelData.consumption;
        mockResult.fuelCost = fuelData.cost;
      
      setRouteResult(mockResult);
      drawRouteOnMap(mockResult.coordinates);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para dibujar ruta en el mapa
  const drawRouteOnMap = (coordinates: number[][]) => {
    if (!mapInstanceRef.current) return;

    // Dibujar nueva ruta - convertir coordenadas a formato Leaflet
    if (coordinates.length > 1) {
      const routeCoordinates = coordinates.map(coord => [coord[0], coord[1]] as [number, number]);
      
      // Color de la ruta para automóvil
      const routeColor = '#3B82F6'; // Azul para automóvil
      const routeWeight = 5;
      const routeOpacity = 0.9;
      
      const routeLine = L.polyline(routeCoordinates, {
        color: routeColor,
        weight: routeWeight,
        opacity: routeOpacity
      }).addTo(mapInstanceRef.current);
      
      // Agregar información del modo de transporte en el mapa
      if (routeCoordinates.length > 0) {
        const midPoint = Math.floor(routeCoordinates.length / 2);
        const [midLat, midLng] = routeCoordinates[midPoint];
        
        const modeIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: ${routeColor}; width: 40px; height: 40px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px; box-shadow: 0 4px 8px rgba(0,0,0,0.3);">🚗</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });
        
        L.marker([midLat, midLng], { icon: modeIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>Modo: Automóvil</b>`);
      }
    }
  };

  // Función para limpiar ruta
  const clearRoute = () => {
    setRouteResult(null);
    setPoints([]); // Eliminar todos los puntos
    
    // Limpiar ruta del mapa y marcadores de modo de transporte
    if (mapInstanceRef.current) {
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Polyline) {
          mapInstanceRef.current!.removeLayer(layer);
        } else if (layer instanceof L.Marker) {
          const popup = layer.getPopup();
          if (popup) {
            const content = popup.getContent();
            if (typeof content === 'string' && content.includes('Modo:')) {
              mapInstanceRef.current!.removeLayer(layer);
            }
          }
        }
      });
    }
  };

  // Función para centrar el mapa de forma segura y mostrar ubicación del usuario
  const safeSetMapView = (location: [number, number], zoom: number) => {
    if (!mapInstanceRef.current) {
      console.warn('Mapa no disponible para centrar');
      return;
    }
    
    // Usar un timeout más largo para asegurar que el mapa esté completamente estable
    setTimeout(() => {
      try {
        if (mapInstanceRef.current && mapInstanceRef.current.getContainer()) {
          // Verificar que el mapa esté en un estado estable
          const container = mapInstanceRef.current.getContainer();
          if (container && container.style && container.style.display !== 'none') {
            mapInstanceRef.current.setView(location, zoom, {
              animate: true,
              duration: 0.5
            });
            console.log('Mapa centrado de forma segura en:', location);
            
            // Solo agregar el marcador cuando el usuario hace clic en "Ir a Mi Ubicación"
            addUserLocationMarker(location);
            
            // Agregar la ubicación del usuario como primer punto de la ruta
            addUserLocationAsPoint(location);
          } else {
            console.warn('Contenedor del mapa no está visible, reintentando...');
            // Reintentar después de un delay
            setTimeout(() => safeSetMapView(location, zoom), 500);
          }
        }
      } catch (error) {
        console.warn('Error al centrar el mapa, reintentando en 1 segundo:', error);
        // Reintentar después de un delay más largo
        setTimeout(() => safeSetMapView(location, zoom), 1000);
      }
    }, 300);
  };

  console.log('Renderizando RouteOptimizer, mapRef.current:', mapRef.current);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {/* Mapa - Pantalla completa */}
      <div className="flex-1 relative bg-white">
        <div 
          ref={mapRef} 
          className="w-full h-full"
          style={{ 
            minHeight: '600px',
            border: '2px solid red',
            backgroundColor: '#f0f0f0'
          }}
        />
        
        {/* Panel flotante de controles */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200 p-3 space-y-2 max-w-64 z-10">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Controles</h3>
            <span className="text-xs text-gray-500">Puntos: {points.length}</span>
          </div>
          
          {/* Información de ubicación actual */}
          {userLocation && (
            <div className="bg-purple-50 border border-purple-200 rounded-md p-2 mb-2">
              <p className="text-xs text-purple-800 font-medium">📍 Tu ubicación actual</p>
              <p className="text-xs text-purple-600">
                {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
              </p>
              <p className="text-xs text-purple-500 mt-1">
                💡 Usa "Ir a Mi Ubicación" para agregar tu punto como inicio
              </p>
            </div>
          )}
          
          <div className="space-y-2">
            {userLocation && (
              <button
                onClick={() => safeSetMapView(userLocation, 16)}
                className="w-full px-3 py-1.5 bg-purple-600 text-white rounded-md hover:bg-purple-700 flex items-center justify-center text-xs transition-all duration-200"
              >
                <Map className="w-3 h-3 mr-1" />
                Agregar Mi Ubicación
              </button>
            )}
            
            {points.length >= 2 && (
              <button
                onClick={calculateRoute}
                disabled={isLoading}
                className="w-full px-3 py-1.5 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-xs transition-all duration-200"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
                    Calculando...
                  </>
                ) : (
                  <>
                    <Route className="w-3 h-3 mr-1" />
                    Calcular Ruta
                  </>
                )}
              </button>
            )}
            
            {routeResult && (
              <button
                onClick={clearRoute}
                className="w-full px-3 py-1.5 bg-gray-500 text-white rounded-md hover:bg-gray-600 text-xs transition-all duration-200"
              >
                Limpiar Ruta
              </button>
            )}
          </div>
          
          {/* Selector de tipo de combustible */}
          <div className="pt-2 border-t border-gray-200">
            <div className="text-xs mb-2">
              <span className="text-gray-600 font-medium">Tipo de Combustible:</span>
            </div>
            <select
              value={selectedFuelType}
              onChange={(e) => setSelectedFuelType(e.target.value)}
              className="w-full text-xs p-1 border border-gray-300 rounded bg-white"
            >
              {fuelTypes.map((fuel) => (
                <option key={fuel.id} value={fuel.id}>
                  {fuel.name} - {fuel.description}
                </option>
              ))}
            </select>
          </div>
          
          {/* Información de la ruta */}
          {routeResult && (
            <div className="pt-2 border-t border-gray-200">
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Distancia:</span>
                  <span className="font-medium">{routeResult.distance.toFixed(1)} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tiempo:</span>
                  <span className="font-medium">{routeResult.duration.toFixed(0)} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Combustible:</span>
                  <span className="font-medium">{routeResult.fuelConsumption?.toFixed(1)} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Costo:</span>
                  <span className="font-medium">${routeResult.fuelCost?.toFixed(2)}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {fuelTypes.find(f => f.id === selectedFuelType)?.name}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Panel flotante de puntos */}
        {points.length > 0 && (
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200 p-3 max-w-72 max-h-96 overflow-y-auto z-10">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              Puntos ({points.length})
            </h3>
            
            <div className="space-y-2">
              {points.map((point, index) => (
                <div key={point.id} className={`flex items-center justify-between p-2 rounded-md border ${
                  index === 0 
                    ? 'bg-green-50 border-green-200' 
                    : index === points.length - 1 
                    ? 'bg-red-50 border-red-200'
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-center space-x-2 flex-1">
                    <div className="text-lg flex items-center justify-center w-6 h-6">
                      {index === 0 ? '🚀' : index === points.length - 1 ? '🎯' : '📍'}
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-medium ${
                        index === 0 
                          ? 'text-green-800' 
                          : index === points.length - 1 
                          ? 'text-red-800'
                          : 'text-blue-800'
                      }`}>
                        {index === 0 ? 'INICIO' : index === points.length - 1 ? 'FINAL' : `Punto ${index + 1}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removePoint(point.id)}
                    className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                    title="Eliminar punto"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteOptimizer; 