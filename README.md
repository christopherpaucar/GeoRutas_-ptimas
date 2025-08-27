# 🚗 GeoRutas Óptimas - Optimización de Rutas y Combustible

## 📋 Descripción del Proyecto

**GeoRutas Óptimas** es una aplicación web moderna diseñada para optimizar rutas de transporte y minimizar el consumo de combustible. Esta aplicación utiliza tecnologías gratuitas y de código abierto para ofrecer la mejor experiencia de planificación de rutas sin costos recurrentes.

### 🎯 Objetivos Principales

- **Optimización de Rutas**: Encontrar las rutas más eficientes en términos de consumo de combustible
- **Cálculo de Combustible**: Estimación precisa con precios reales de Ecuador
- **Análisis de Factores**: Considerar pendientes, tráfico, tipo de carretera y características del vehículo
- **Ahorro de Costos**: Reducir gastos de combustible con rutas optimizadas
- **Interfaz Moderna**: Proporcionar una experiencia de usuario intuitiva y responsive

## ✨ Características Principales

### 🗺️ Optimización de Rutas
- **Ruta Simple (A → B)**: Optimización de punto a punto
- **Ruta Múltiple (A → B → C)**: Optimización con múltiples paradas
- **Mapas Interactivos**: Visualización de rutas con Leaflet + OpenStreetMap
- **Cálculo en Tiempo Real**: Usando OSRM (Open Source Routing Machine)

### ⛽ Cálculo de Combustible
- **Factores de Ajuste**: Pendiente, tráfico, tipo de carretera, velocidad, carga
- **Precios Reales**: Gasolina Extra, Súper y Diesel de Ecuador
- **Análisis de Costos**: Estimación de gastos y ahorros potenciales
- **Selector de Combustible**: Múltiples tipos de combustible disponibles

### 🚀 Tecnologías Modernas
- **APIs Gratuitas**: Sin costos recurrentes ni límites de uso
- **Código Abierto**: Tecnologías transparentes y confiables
- **Responsive Design**: Funciona en todos los dispositivos
- **Geolocalización**: Ubicación automática del usuario

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** - Biblioteca de interfaz de usuario moderna
- **TypeScript** - JavaScript tipado para mayor robustez
- **Tailwind CSS** - Framework CSS utility-first
- **Leaflet** - Mapas interactivos de código abierto
- **Lucide React** - Iconos modernos y consistentes

### Backend
- **Node.js** - Runtime de JavaScript del lado del servidor
- **Express.js** - Framework web minimalista y flexible
- **CORS** - Configuración de seguridad para APIs
- **Helmet** - Headers de seguridad

### APIs y Servicios
- **OSRM** - Open Source Routing Machine (gratuito)
- **OpenStreetMap** - Datos geográficos gratuitos
- **Geolocation API** - Ubicación del navegador

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- Git

### 1. Clonar el Repositorio
```bash
git clone https://github.com/christopherpaucar/GeoRutas_-ptimas.git
cd GeoRutas_-ptimas
```

### 2. Instalar Dependencias del Backend
```bash
npm install
```

### 3. Instalar Dependencias del Frontend
```bash
cd frontend
npm install
cd ..
```

### 4. Configurar Variables de Entorno (Opcional)
Crear archivo `.env` en la raíz del proyecto si necesitas configuración personalizada:
```env
# Puerto del servidor
PORT=3001

# Configuración de la base de datos (si se implementa)
DATABASE_URL=postgresql://usuario:password@localhost:5432/georutas
```

**Nota**: Esta aplicación funciona sin API keys ya que utiliza servicios gratuitos y de código abierto.

### 5. Ejecutar la Aplicación

#### Desarrollo
```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start
```

#### Producción
```bash
# Construir frontend
cd frontend
npm run build
cd ..

# Ejecutar servidor
npm start
```

## 📱 Uso de la Aplicación

### 1. Interfaz Principal
- **Mapa Interactivo**: Visualización completa con Leaflet
- **Geolocalización**: Ubicación automática del usuario
- **Selector de Combustible**: Múltiples tipos disponibles

### 2. Optimizador de Rutas
- **Agregar Mi Ubicación**: Botón para usar tu ubicación actual
- **Clic en el Mapa**: Agregar puntos de ruta manualmente
- **Múltiples Puntos**: Crear rutas complejas A → B → C
- **Cálculo Automático**: Recalcula al eliminar puntos

### 3. Información de Ruta
- **Distancia**: En kilómetros
- **Tiempo**: Estimado en minutos
- **Combustible**: Consumo en litros
- **Costo**: Estimación en dólares (precios Ecuador)

### 4. Características Avanzadas
- **Recálculo Automático**: Al cambiar puntos o combustible
- **Marcadores Personalizados**: Diferentes iconos por tipo de punto
- **Rutas Visuales**: Líneas de colores en el mapa

## 🔧 Configuración Avanzada

### Personalización de Mapas
1. Cambiar proveedor de tiles en `RouteOptimizer.tsx`
2. Personalizar estilos de marcadores
3. Ajustar colores de rutas

### Optimización de Rendimiento
- Cache de rutas frecuentes
- Lazy loading de componentes
- Optimización de imágenes

### Personalización de Combustible
- Agregar nuevos tipos de combustible
- Modificar precios en `fuelConsumption.js`
- Ajustar factores de cálculo

## 📊 Algoritmos Implementados

### Cálculo de Rutas (OSRM)
```javascript
// API de OSRM para cálculo de rutas
const response = await fetch(
  `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
);
```

### Cálculo de Consumo de Combustible
```javascript
// Fórmula de consumo con factores de ajuste
const fuelConsumption = baseConsumption * 
  elevationFactor * 
  trafficFactor * 
  roadFactor * 
  speedFactor * 
  loadFactor;
```

### Optimización de Rutas
- Minimizar consumo de combustible
- Reducir tiempo de viaje
- Considerar factores de elevación
- Ajustar por condiciones de tráfico

## 🧪 Testing

### Backend
```bash
npm test
```

### Frontend
```bash
cd frontend
npm test
```

### Tests de Integración
```bash
npm run test:integration
```

## 📈 Métricas y Rendimiento

### Indicadores de Calidad
- **Tiempo de Respuesta**: < 3 segundos para rutas complejas
- **Precisión**: Estimaciones de combustible basadas en factores reales
- **Disponibilidad**: 99.9% (servicios gratuitos y confiables)

### Optimizaciones Implementadas
- Cálculo automático de rutas
- Recálculo inteligente al modificar puntos
- Interfaz responsive y optimizada
- Geolocalización nativa del navegador

## 🔒 Seguridad

### Medidas Implementadas
- Validación de entrada en frontend y backend
- Sanitización de datos
- Rate limiting en APIs
- Headers de seguridad (Helmet)
- CORS configurado apropiadamente

### Autenticación (Futuro)
- JWT tokens
- OAuth 2.0
- Autenticación de dos factores

## 🚀 Despliegue

### Heroku
```bash
heroku create georutas-optimas
git push heroku main
```

### Docker
```bash
docker build -t georutas-optimas .
docker run -p 3001:3001 georutas-optimas
```

### Vercel/Netlify (Frontend)
```bash
cd frontend
npm run build
# Subir carpeta build a la plataforma
```

## 🤝 Contribución

### Cómo Contribuir
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Estándares de Código
- ESLint + Prettier para JavaScript/TypeScript
- Black + isort para Python
- Conventional Commits para mensajes de commit
- Tests unitarios obligatorios

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👥 Autores

- **Christopher Paucar** - *Desarrollo inicial* - [christopherpaucar](https://github.com/christopherpaucar)

## 🙏 Agradecimientos

- Universidad Técnica de Ambato
- Comunidad de desarrolladores open source
- Servicios de mapas y APIs utilizados (OSRM, OpenStreetMap)

## 📞 Contacto

- **Proyecto**: [https://github.com/christopherpaucar/GeoRutas_-ptimas](https://github.com/christopherpaucar/GeoRutas_-ptimas)
- **GitHub**: [christopherpaucar](https://github.com/christopherpaucar)

## 🔮 Roadmap

### Versión 1.1 (Próximo)
- [ ] Integración con GPS en tiempo real
- [ ] Modo offline
- [ ] Notificaciones push

### Versión 1.2 (Futuro)
- [ ] Machine Learning para predicciones
- [ ] API GraphQL
- [ ] Microservicios

### Versión 2.0 (Largo Plazo)
- [ ] Aplicación móvil nativa
- [ ] Integración con vehículos eléctricos
- [ ] Análisis de big data

---

⭐ **¡Si este proyecto te ayuda, considera darle una estrella!** 