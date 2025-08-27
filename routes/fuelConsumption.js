const express = require('express');
const router = express.Router();

// Calcular consumo de combustible detallado
router.post('/calculate', (req, res) => {
  try {
    const { 
      distance, 
      elevation, 
      vehicleType, 
      fuelEfficiency, 
      trafficConditions,
      roadType,
      speed,
      load,
      fuelType,
      fuelPrice
    } = req.body;

    if (!distance || !fuelEfficiency) {
      return res.status(400).json({ error: 'Distancia y eficiencia de combustible son requeridas' });
    }

    // Consumo base
    let baseConsumption = distance / fuelEfficiency;

    // Factores de ajuste
    let elevationFactor = 1.0;
    let trafficFactor = 1.0;
    let roadFactor = 1.0;
    let speedFactor = 1.0;
    let loadFactor = 1.0;

    // Ajuste por elevación (pendiente)
    if (elevation) {
      const elevationChange = elevation.end - elevation.start;
      const slope = elevationChange / distance;
      
      if (slope > 0.05) { // Pendiente > 5%
        elevationFactor = 1.0 + (slope * 2); // +2% por cada 1% de pendiente
      } else if (slope < -0.05) { // Pendiente < -5%
        elevationFactor = 1.0 - (Math.abs(slope) * 0.5); // -0.5% por cada 1% de bajada
      }
    }

    // Ajuste por condiciones de tráfico
    if (trafficConditions) {
      switch (trafficConditions) {
        case 'heavy':
          trafficFactor = 1.3; // +30% en tráfico pesado
          break;
        case 'moderate':
          trafficFactor = 1.15; // +15% en tráfico moderado
          break;
        case 'light':
          trafficFactor = 1.05; // +5% en tráfico ligero
          break;
        default:
          trafficFactor = 1.0;
      }
    }

    // Ajuste por tipo de carretera
    if (roadType) {
      switch (roadType) {
        case 'highway':
          roadFactor = 0.9; // -10% en autopista
          break;
        case 'urban':
          roadFactor = 1.2; // +20% en ciudad
          break;
        case 'rural':
          roadFactor = 1.1; // +10% en carretera rural
          break;
        case 'mountain':
          roadFactor = 1.4; // +40% en carretera de montaña
          break;
        default:
          roadFactor = 1.0;
      }
    }

    // Ajuste por velocidad
    if (speed) {
      if (speed < 60) { // Velocidad baja
        speedFactor = 1.2; // +20% por conducción lenta
      } else if (speed > 120) { // Velocidad alta
        speedFactor = 1.3; // +30% por alta velocidad
      } else if (speed >= 80 && speed <= 100) { // Velocidad óptima
        speedFactor = 0.95; // -5% en velocidad óptima
      }
    }

    // Ajuste por carga
    if (load) {
      const loadPercentage = load / 1000; // Carga en toneladas
      loadFactor = 1.0 + (loadPercentage * 0.1); // +10% por tonelada
    }

    // Consumo final calculado
    const finalConsumption = baseConsumption * elevationFactor * trafficFactor * roadFactor * speedFactor * loadFactor;

    // Costo estimado (precios de Ecuador - 2024)
    // Gasolina Extra: $2.40/galón ≈ $0.63/litro
    // Gasolina Súper: $4.10/galón ≈ $1.08/litro
    // Diesel: $1.75/galón ≈ $0.46/litro
    const finalFuelPrice = fuelPrice || 0.63; // Usar precio enviado o default a Gasolina Extra
    const estimatedCost = finalConsumption * finalFuelPrice;

    // Ahorros potenciales
    const potentialSavings = {
      optimalSpeed: baseConsumption * 0.15, // 15% ahorro con velocidad óptima
      optimalRoute: baseConsumption * 0.10, // 10% ahorro con ruta óptima
      maintenance: baseConsumption * 0.05,  // 5% ahorro con mantenimiento
      drivingStyle: baseConsumption * 0.08  // 8% ahorro con estilo de conducción
    };

    res.json({
      success: true,
      calculation: {
        baseConsumption: baseConsumption.toFixed(2),
        finalConsumption: finalConsumption.toFixed(2),
        factors: {
          elevation: elevationFactor.toFixed(3),
          traffic: trafficFactor.toFixed(3),
          road: roadFactor.toFixed(3),
          speed: speedFactor.toFixed(3),
          load: loadFactor.toFixed(3)
        },
        totalMultiplier: (elevationFactor * trafficFactor * roadFactor * speedFactor * loadFactor).toFixed(3)
      },
      cost: {
        fuelConsumption: finalConsumption.toFixed(2),
        estimatedCost: estimatedCost.toFixed(2),
        costPerKm: (estimatedCost / distance).toFixed(3)
      },
      optimization: {
        potentialSavings: potentialSavings,
        totalPotentialSavings: Object.values(potentialSavings).reduce((a, b) => a + b, 0).toFixed(2),
        recommendations: generateRecommendations({
          elevationFactor,
          trafficFactor,
          roadFactor,
          speedFactor,
          loadFactor
        })
      }
    });

  } catch (error) {
    console.error('Error calculando consumo de combustible:', error);
    res.status(500).json({ 
      error: 'Error al calcular el consumo de combustible',
      details: error.message 
    });
  }
});

// Obtener recomendaciones de optimización
router.get('/recommendations', (req, res) => {
  try {
    const { vehicleType, currentEfficiency, drivingConditions } = req.query;

    const recommendations = {
      general: [
        'Mantén una velocidad constante entre 80-100 km/h',
        'Evita aceleraciones y frenadas bruscas',
        'Mantén los neumáticos inflados correctamente',
        'Realiza mantenimiento regular del vehículo',
        'Planifica rutas para evitar tráfico'
      ],
      specific: []
    };

    // Recomendaciones específicas por tipo de vehículo
    if (vehicleType) {
      switch (vehicleType) {
        case 'car':
          recommendations.specific.push(
            'Usa el aire acondicionado solo cuando sea necesario',
            'Cierra las ventanas en carretera para reducir resistencia aerodinámica'
          );
          break;
        case 'truck':
          recommendations.specific.push(
            'Distribuye la carga uniformemente',
            'Evita sobrecargar el vehículo',
            'Usa marchas largas en carretera'
          );
          break;
        case 'motorcycle':
          recommendations.specific.push(
            'Mantén el motor bien afinado',
            'Evita exceder la velocidad recomendada'
          );
          break;
      }
    }

    // Recomendaciones por eficiencia actual
    if (currentEfficiency) {
      const efficiency = parseFloat(currentEfficiency);
      if (efficiency < 6) {
        recommendations.specific.push(
          'Tu eficiencia está por debajo del promedio. Considera revisar el motor',
          'Verifica que no haya fugas de combustible',
          'Revisa el sistema de inyección'
        );
      } else if (efficiency > 10) {
        recommendations.specific.push(
          '¡Excelente eficiencia! Mantén tus buenos hábitos de conducción'
        );
      }
    }

    // Recomendaciones por condiciones de conducción
    if (drivingConditions) {
      if (drivingConditions.includes('mountain')) {
        recommendations.specific.push(
          'En subidas, mantén una velocidad constante',
          'Usa marchas cortas en descensos para aprovechar el frenado del motor'
        );
      }
      if (drivingConditions.includes('city')) {
        recommendations.specific.push(
          'Anticipa el tráfico para evitar frenadas bruscas',
          'Usa el freno del motor cuando sea posible'
        );
      }
    }

    res.json({
      success: true,
      recommendations: recommendations
    });

  } catch (error) {
    console.error('Error obteniendo recomendaciones:', error);
    res.status(500).json({ 
      error: 'Error al obtener recomendaciones',
      details: error.message 
    });
  }
});

// Calcular ruta más eficiente en combustible
router.post('/optimal-route', (req, res) => {
  try {
    const { startPoint, endPoint, alternatives = 3 } = req.body;

    if (!startPoint || !endPoint) {
      return res.status(400).json({ error: 'Puntos de inicio y fin son requeridos' });
    }

    // Simular cálculo de rutas alternativas
    const routes = [];
    
    for (let i = 0; i < alternatives; i++) {
      const distance = Math.random() * 50 + 10; // 10-60 km
      const elevation = Math.random() * 200 - 100; // -100 a +100 m
      const traffic = ['light', 'moderate', 'heavy'][Math.floor(Math.random() * 3)];
      
      const route = {
        id: i + 1,
        name: `Ruta ${i + 1}`,
        distance: distance.toFixed(1),
        elevation: elevation.toFixed(0),
        traffic: traffic,
        fuelConsumption: calculateRouteFuelConsumption(distance, elevation, traffic),
        estimatedTime: (distance / (50 - i * 10)).toFixed(1), // Tiempo estimado
        advantages: generateRouteAdvantages(i),
        disadvantages: generateRouteDisadvantages(i)
      };
      
      routes.push(route);
    }

    // Ordenar por consumo de combustible
    routes.sort((a, b) => a.fuelConsumption - b.fuelConsumption);

    res.json({
      success: true,
      routes: routes,
      recommendation: {
        mostEfficient: routes[0],
        fastest: routes.find(r => parseFloat(r.estimatedTime) === Math.min(...routes.map(r => parseFloat(r.estimatedTime)))) || routes[0],
        shortest: routes.find(r => parseFloat(r.distance) === Math.min(...routes.map(r => parseFloat(r.distance)))) || routes[0]
      }
    });

  } catch (error) {
    console.error('Error calculando ruta óptima:', error);
    res.status(500).json({ 
      error: 'Error al calcular la ruta óptima',
      details: error.message 
    });
  }
});

// Función auxiliar para calcular consumo de combustible de una ruta
function calculateRouteFuelConsumption(distance, elevation, traffic) {
  let baseConsumption = distance / 7.5; // 7.5 km/L base
  
  // Ajuste por elevación
  if (elevation > 0) {
    baseConsumption += (elevation / 100) * (distance / 10) * 0.3;
  } else if (elevation < 0) {
    baseConsumption -= Math.abs(elevation / 100) * (distance / 10) * 0.1;
  }
  
  // Ajuste por tráfico
  switch (traffic) {
    case 'heavy':
      baseConsumption *= 1.3;
      break;
    case 'moderate':
      baseConsumption *= 1.15;
      break;
    case 'light':
      baseConsumption *= 1.05;
      break;
  }
  
  return Math.max(baseConsumption, 0.1).toFixed(2);
}

// Función para generar ventajas de ruta
function generateRouteAdvantages(index) {
  const advantages = [
    ['Menor tráfico', 'Mejor vista panorámica', 'Menos semáforos'],
    ['Ruta más directa', 'Mejor iluminación', 'Más estaciones de servicio'],
    ['Carretera principal', 'Mejor señalización', 'Más opciones de descanso']
  ];
  
  return advantages[index] || advantages[0];
}

// Función para generar desventajas de ruta
function generateRouteDisadvantages(index) {
  const disadvantages = [
    ['Mayor distancia', 'Más curvas', 'Menos servicios'],
    ['Más tráfico', 'Semáforos frecuentes', 'Velocidad reducida'],
    ['Peajes', 'Mayor congestión', 'Más tiempo de espera']
  ];
  
  return disadvantages[index] || disadvantages[0];
}

// Función para generar recomendaciones
function generateRecommendations(factors) {
  const recommendations = [];
  
  if (factors.elevation > 1.1) {
    recommendations.push('Considera una ruta alternativa con menos pendiente');
  }
  
  if (factors.traffic > 1.2) {
    recommendations.push('Planifica tu viaje para evitar horas pico');
  }
  
  if (factors.speed > 1.2) {
    recommendations.push('Reduce la velocidad para mejorar la eficiencia');
  }
  
  if (factors.load > 1.1) {
    recommendations.push('Considera distribuir la carga en múltiples viajes');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('¡Excelente! Tu ruta está optimizada para el consumo de combustible');
  }
  
  return recommendations;
}

module.exports = router; 