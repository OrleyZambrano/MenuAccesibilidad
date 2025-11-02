import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapaRutas.css';

// Fix para los iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Iconos personalizados para diferentes tipos de marcadores
const createCustomIcon = (color, iconType = 'marker') => {
  const svgIcon = `
    <svg width="25" height="25" viewBox="0 0 25 25" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12.5" cy="12.5" r="10" fill="${color}" stroke="white" stroke-width="2"/>
      <text x="12.5" y="17" text-anchor="middle" fill="white" font-size="12" font-weight="bold">
        ${iconType === 'start' ? 'I' : iconType === 'end' ? 'F' : 'S'}
      </text>
    </svg>
  `;
  return L.divIcon({
    html: svgIcon,
    className: 'custom-marker-icon',
    iconSize: [25, 25],
    iconAnchor: [12.5, 12.5],
  });
};

// Componente para manejar eventos del mapa
const MapEventHandler = ({ onMapClick, selectedPoint, setSelectedPoint }) => {
  const map = useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng);
      }
    },
    keydown: (e) => {
      // Navegación por teclado
      const step = 0.001;
      let newCenter = map.getCenter();
      
      switch (e.originalEvent.key) {
        case 'ArrowUp':
          newCenter.lat += step;
          break;
        case 'ArrowDown':
          newCenter.lat -= step;
          break;
        case 'ArrowLeft':
          newCenter.lng -= step;
          break;
        case 'ArrowRight':
          newCenter.lng += step;
          break;
        case 'Enter':
          if (selectedPoint) {
            onMapClick && onMapClick(selectedPoint);
          }
          break;
        default:
          return;
      }
      
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.originalEvent.key)) {
        e.originalEvent.preventDefault();
        map.setView(newCenter, map.getZoom());
        setSelectedPoint && setSelectedPoint(newCenter);
      }
    }
  });

  return null;
};

// Componente para controlar el zoom con teclado
const MapKeyboardController = () => {
  const map = useMap();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.closest('.leaflet-container')) {
        switch (e.key) {
          case '+':
          case '=':
            e.preventDefault();
            map.zoomIn();
            break;
          case '-':
            e.preventDefault();
            map.zoomOut();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [map]);

  return null;
};

const MapaRutas = ({ 
  rutas = [], 
  sensores = [], 
  onRutaClick, 
  modoSeleccion = false,
  onPuntoSeleccionado,
  centro = [40.4168, -3.7038], // Madrid por defecto
  zoom = 13,
  altura = '500px',
  mostrarControles = true
}) => {
  const [rutaSeleccionada, setRutaSeleccionada] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [filtroRutas, setFiltroRutas] = useState('todas');
  const [mostrarSensores, setMostrarSensores] = useState(true);
  const [infoVisible, setInfoVisible] = useState(true);
  const mapRef = useRef(null);

  // Filtrar rutas según el filtro seleccionado
  const rutasFiltradas = rutas.filter(ruta => {
    if (filtroRutas === 'todas') return true;
    if (filtroRutas === 'optimas') return ruta.tipo === 'optima';
    if (filtroRutas === 'alternativas') return ruta.tipo === 'alternativa';
    if (filtroRutas === 'favoritas') return ruta.favorita;
    return true;
  });

  // Colores para diferentes tipos de rutas
  const getColorRuta = (ruta) => {
    if (ruta.favorita) return '#ff6b35';
    switch (ruta.tipo) {
      case 'optima': return '#2563eb';
      case 'alternativa': return '#10b981';
      default: return '#6b7280';
    }
  };

  // Manejar clic en el mapa
  const handleMapClick = (latlng) => {
    if (modoSeleccion && onPuntoSeleccionado) {
      onPuntoSeleccionado(latlng);
    }
    setSelectedPoint(latlng);
  };

  // Calcular bounds para ajustar la vista
  const calcularBounds = () => {
    if (rutasFiltradas.length === 0) return null;
    
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;
    
    rutasFiltradas.forEach(ruta => {
      if (ruta.coordenadas) {
        ruta.coordenadas.forEach(([lat, lng]) => {
          minLat = Math.min(minLat, lat);
          maxLat = Math.max(maxLat, lat);
          minLng = Math.min(minLng, lng);
          maxLng = Math.max(maxLng, lng);
        });
      }
    });
    
    if (minLat === Infinity) return null;
    return [[minLat, minLng], [maxLat, maxLng]];
  };

  // Ajustar vista a todas las rutas
  const ajustarVistaRutas = () => {
    const bounds = calcularBounds();
    if (bounds && mapRef.current) {
      mapRef.current.fitBounds(bounds, { padding: [20, 20] });
    }
  };

  return (
    <div className="mapa-rutas-container">
      {mostrarControles && (
        <div className="mapa-controles" role="toolbar" aria-label="Controles del mapa">
          <div className="controles-filtros">
            <label htmlFor="filtro-rutas" className="sr-only">
              Filtrar rutas por tipo
            </label>
            <select
              id="filtro-rutas"
              value={filtroRutas}
              onChange={(e) => setFiltroRutas(e.target.value)}
              className="control-select"
              aria-label="Seleccionar tipo de rutas a mostrar"
            >
              <option value="todas">Todas las rutas</option>
              <option value="optimas">Rutas óptimas</option>
              <option value="alternativas">Rutas alternativas</option>
              <option value="favoritas">Rutas favoritas</option>
            </select>

            <button
              type="button"
              onClick={() => setMostrarSensores(!mostrarSensores)}
              className={`control-button ${mostrarSensores ? 'active' : ''}`}
              aria-pressed={mostrarSensores}
              aria-label={`${mostrarSensores ? 'Ocultar' : 'Mostrar'} sensores en el mapa`}
            >
              <span className="button-icon">📍</span>
              Sensores
            </button>

            <button
              type="button"
              onClick={ajustarVistaRutas}
              className="control-button"
              aria-label="Ajustar vista para mostrar todas las rutas"
              disabled={rutasFiltradas.length === 0}
            >
              <span className="button-icon">🔍</span>
              Ajustar vista
            </button>

            <button
              type="button"
              onClick={() => setInfoVisible(!infoVisible)}
              className={`control-button ${infoVisible ? 'active' : ''}`}
              aria-pressed={infoVisible}
              aria-label={`${infoVisible ? 'Ocultar' : 'Mostrar'} información del mapa`}
            >
              <span className="button-icon">ℹ️</span>
              Info
            </button>
          </div>

          {infoVisible && (
            <div className="mapa-info" role="region" aria-label="Información del mapa">
              <div className="info-stats">
                <span className="stat">
                  <strong>{rutasFiltradas.length}</strong> rutas mostradas
                </span>
                {mostrarSensores && (
                  <span className="stat">
                    <strong>{sensores.length}</strong> sensores
                  </span>
                )}
                {rutaSeleccionada && (
                  <span className="stat selected-route">
                    Ruta seleccionada: <strong>{rutaSeleccionada.nombre}</strong>
                  </span>
                )}
              </div>

              <div className="info-leyenda">
                <div className="leyenda-item">
                  <span className="leyenda-color optima"></span>
                  <span>Rutas óptimas</span>
                </div>
                <div className="leyenda-item">
                  <span className="leyenda-color alternativa"></span>
                  <span>Rutas alternativas</span>
                </div>
                <div className="leyenda-item">
                  <span className="leyenda-color favorita"></span>
                  <span>Rutas favoritas</span>
                </div>
                {mostrarSensores && (
                  <div className="leyenda-item">
                    <span className="leyenda-sensor"></span>
                    <span>Sensores</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div 
        className="mapa-container"
        style={{ height: altura }}
        role="application"
        aria-label="Mapa interactivo de rutas y sensores"
        tabIndex={0}
      >
        <MapContainer
          center={centro}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
          keyboard={true}
          keyboardPanDelta={80}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          <MapEventHandler 
            onMapClick={handleMapClick}
            selectedPoint={selectedPoint}
            setSelectedPoint={setSelectedPoint}
          />
          <MapKeyboardController />

          {/* Renderizar rutas */}
          {rutasFiltradas.map((ruta) => (
            <React.Fragment key={ruta.id}>
              {ruta.coordenadas && (
                <Polyline
                  positions={ruta.coordenadas}
                  color={getColorRuta(ruta)}
                  weight={ruta.favorita ? 6 : 4}
                  opacity={0.8}
                  eventHandlers={{
                    click: () => {
                      setRutaSeleccionada(ruta);
                      onRutaClick && onRutaClick(ruta);
                    },
                    mouseover: (e) => {
                      e.target.setStyle({ weight: 8, opacity: 1 });
                    },
                    mouseout: (e) => {
                      e.target.setStyle({ 
                        weight: ruta.favorita ? 6 : 4, 
                        opacity: 0.8 
                      });
                    }
                  }}
                >
                  <Popup>
                    <div className="ruta-popup">
                      <h4>{ruta.nombre}</h4>
                      <div className="popup-info">
                        <p><strong>Tipo:</strong> {ruta.tipo}</p>
                        <p><strong>Distancia:</strong> {ruta.distancia} km</p>
                        <p><strong>Tiempo estimado:</strong> {ruta.tiempo_estimado} min</p>
                        <p><strong>Nivel de tráfico:</strong> {ruta.nivel_trafico}</p>
                        {ruta.favorita && <p className="favorita">⭐ Ruta favorita</p>}
                      </div>
                      {ruta.descripcion && (
                        <p className="popup-descripcion">{ruta.descripcion}</p>
                      )}
                    </div>
                  </Popup>
                </Polyline>
              )}

              {/* Marcadores de inicio y fin de ruta */}
              {ruta.coordenadas && ruta.coordenadas.length > 0 && (
                <>
                  <Marker
                    position={ruta.coordenadas[0]}
                    icon={createCustomIcon(getColorRuta(ruta), 'start')}
                  >
                    <Popup>
                      <div>
                        <strong>Inicio de ruta:</strong> {ruta.nombre}
                        <br />
                        <small>Origen: {ruta.origen || 'No especificado'}</small>
                      </div>
                    </Popup>
                  </Marker>
                  
                  <Marker
                    position={ruta.coordenadas[ruta.coordenadas.length - 1]}
                    icon={createCustomIcon(getColorRuta(ruta), 'end')}
                  >
                    <Popup>
                      <div>
                        <strong>Final de ruta:</strong> {ruta.nombre}
                        <br />
                        <small>Destino: {ruta.destino || 'No especificado'}</small>
                      </div>
                    </Popup>
                  </Marker>
                </>
              )}
            </React.Fragment>
          ))}

          {/* Renderizar sensores */}
          {mostrarSensores && sensores.map((sensor) => (
            <Marker
              key={`sensor-${sensor.id}`}
              position={[sensor.latitud, sensor.longitud]}
              icon={createCustomIcon(
                sensor.estado === 'activo' ? '#10b981' : 
                sensor.estado === 'mantenimiento' ? '#f59e0b' : '#ef4444',
                'sensor'
              )}
            >
              <Popup>
                <div className="sensor-popup">
                  <h4>{sensor.nombre}</h4>
                  <div className="popup-info">
                    <p><strong>Ubicación:</strong> {sensor.ubicacion}</p>
                    <p><strong>Tipo:</strong> {sensor.tipo}</p>
                    <p><strong>Estado:</strong> 
                      <span className={`estado-${sensor.estado}`}>
                        {sensor.estado}
                      </span>
                    </p>
                    {sensor.ultima_lectura && (
                      <p><strong>Última lectura:</strong> {new Date(sensor.ultima_lectura).toLocaleString('es-ES')}</p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Punto seleccionado en modo selección */}
          {selectedPoint && modoSeleccion && (
            <Marker
              position={selectedPoint}
              icon={createCustomIcon('#ff6b35', 'selected')}
            >
              <Popup>
                <div>
                  <strong>Punto seleccionado</strong>
                  <br />
                  Lat: {selectedPoint.lat.toFixed(6)}
                  <br />
                  Lng: {selectedPoint.lng.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Controles de accesibilidad */}
      <div className="mapa-accesibilidad" role="region" aria-label="Controles de accesibilidad del mapa">
        <div className="accesibilidad-instrucciones">
          <h4>Navegación por teclado:</h4>
          <ul>
            <li><kbd>Tab</kbd> - Navegar entre controles</li>
            <li><kbd>Flechas</kbd> - Mover el mapa</li>
            <li><kbd>+</kbd>/<kbd>-</kbd> - Zoom in/out</li>
            <li><kbd>Enter</kbd> - Seleccionar punto</li>
            <li><kbd>Espacio</kbd> - Activar controles</li>
          </ul>
        </div>
        
        {rutaSeleccionada && (
          <div className="ruta-seleccionada-info" role="status" aria-live="polite">
            <h4>Ruta seleccionada: {rutaSeleccionada.nombre}</h4>
            <div className="ruta-detalles">
              <p><strong>Distancia:</strong> {rutaSeleccionada.distancia} km</p>
              <p><strong>Tiempo:</strong> {rutaSeleccionada.tiempo_estimado} minutos</p>
              <p><strong>Tipo:</strong> {rutaSeleccionada.tipo}</p>
              <p><strong>Tráfico:</strong> {rutaSeleccionada.nivel_trafico}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapaRutas;