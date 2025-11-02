import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Predicciones from "./pages/Predicciones";
import Rutas from "./pages/Rutas";
import Sensores from "./pages/Sensores";
import Configuracion from "./pages/Configuracion";
import Ayuda from "./pages/Ayuda";
import "./App.css";

// Importar servicios
import { estadisticasService } from "./services/api";
import { useState, useEffect, lazy, Suspense } from "react";

// Cargar MapaRutas dinámicamente
const MapaRutas = lazy(() => import('./components/MapaRutas'));

// Wrapper para MapaRutas con manejo de errores
const MapaRutasWrapper = ({ rutas, sensores, onRutaClick, altura = '500px' }) => {
  return (
    <Suspense fallback={
      <div style={{
        height: altura,
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid var(--border)'
      }}>
        <div>
          <p>Cargando mapa interactivo...</p>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border)',
            borderTop: '3px solid var(--primary-solid)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '1rem auto'
          }}></div>
        </div>
      </div>
    }>
      <MapaRutas
        rutas={rutas}
        sensores={sensores}
        onRutaClick={onRutaClick}
        altura={altura}
      />
    </Suspense>
  );
};

// Componentes de páginas funcionales con base de datos
const Dashboard = () => {
  const [estadisticas, setEstadisticas] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarEstadisticas = async () => {
      try {
        const response = await estadisticasService.obtenerGenerales();
        setEstadisticas(response);
      } catch (err) {
        setError("Error al cargar las estadísticas");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    cargarEstadisticas();
  }, []);

  if (loading)
    return (
      <div className="container">
        <p>Cargando estadísticas...</p>
      </div>
    );
  if (error)
    return (
      <div className="container">
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );

  return (
    <div className="container">
      <h1>Panel de Control</h1>
      <div
        className="dashboard-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "1rem",
          marginTop: "2rem",
        }}
      >
        <div
          className="stat-card"
          style={{
            background: "var(--bg-card)",
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Usuarios Activos</h3>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "var(--primary-solid)",
            }}
          >
            {estadisticas.usuarios_activos || 0}
          </p>
        </div>

        <div
          className="stat-card"
          style={{
            background: "var(--bg-card)",
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Sensores Activos</h3>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "var(--accent-success-solid)",
            }}
          >
            {estadisticas.sensores?.activo || 0}
          </p>
        </div>

        <div
          className="stat-card"
          style={{
            background: "var(--bg-card)",
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Predicciones Hoy</h3>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "var(--accent-warning-solid)",
            }}
          >
            {estadisticas.predicciones_hoy || 0}
          </p>
        </div>

        <div
          className="stat-card"
          style={{
            background: "var(--bg-card)",
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Rutas Favoritas</h3>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "var(--accent-danger-solid)",
            }}
          >
            {estadisticas.rutas_favoritas || 0}
          </p>
        </div>
      </div>

      {estadisticas.sensores && (
        <div style={{ marginTop: "2rem" }}>
          <h3>Estado de Sensores</h3>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              marginTop: "1rem",
            }}
          >
            {Object.entries(estadisticas.sensores).map(([estado, cantidad]) => (
              <span
                key={estado}
                style={{
                  padding: "0.5rem 1rem",
                  background:
                    estado === "activo"
                      ? "var(--accent-success-light)"
                      : "var(--accent-warning-light)",
                  color:
                    estado === "activo"
                      ? "var(--accent-success-solid)"
                      : "var(--accent-warning-solid)",
                  borderRadius: "var(--radius)",
                  fontWeight: "bold",
                }}
              >
                {estado}: {cantidad}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Estadisticas = () => {
  const [predicciones, setPredicciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarPredicciones = async () => {
      try {
        const { prediccionesService } = await import("./services/api");
        const response = await prediccionesService.obtenerTodas();
        setPredicciones(response);
      } catch (err) {
        console.error("Error al cargar predicciones:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarPredicciones();
  }, []);

  if (loading)
    return (
      <div className="container">
        <p>Cargando estadísticas...</p>
      </div>
    );

  // Calcular estadísticas de las predicciones
  const promedioFlujo =
    predicciones.length > 0
      ? (
          predicciones.reduce((sum, p) => sum + p.flujo_vehicular, 0) /
          predicciones.length
        ).toFixed(1)
      : 0;

  const promedioPrecision =
    predicciones.length > 0
      ? (
          (predicciones.reduce((sum, p) => sum + p.precision_modelo, 0) /
            predicciones.length) *
          100
        ).toFixed(1)
      : 0;

  const congesByNivel = predicciones.reduce((acc, p) => {
    acc[p.nivel_congestion] = (acc[p.nivel_congestion] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="container">
      <h1>Estadísticas del Tráfico</h1>

      <div
        className="stats-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "2rem",
          marginTop: "2rem",
        }}
      >
        <div
          style={{
            background: "var(--bg-card)",
            padding: "2rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Resumen General</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            <li style={{ marginBottom: "1rem" }}>
              <strong>Total de Predicciones:</strong> {predicciones.length}
            </li>
            <li style={{ marginBottom: "1rem" }}>
              <strong>Flujo Promedio:</strong> {promedioFlujo} vehículos/hora
            </li>
            <li style={{ marginBottom: "1rem" }}>
              <strong>Precisión Promedio:</strong> {promedioPrecision}%
            </li>
          </ul>
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            padding: "2rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <h3>Niveles de Congestión</h3>
          {Object.entries(congesByNivel).map(([nivel, cantidad]) => (
            <div key={nivel} style={{ marginBottom: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <span style={{ textTransform: "capitalize" }}>{nivel}</span>
                <span>{cantidad}</span>
              </div>
              <div
                style={{
                  background: "var(--border)",
                  height: "8px",
                  borderRadius: "4px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    background:
                      nivel === "bajo"
                        ? "var(--accent-success-solid)"
                        : nivel === "medio"
                        ? "var(--accent-warning-solid)"
                        : "var(--accent-danger-solid)",
                    height: "100%",
                    width: `${(cantidad / predicciones.length) * 100}%`,
                    transition: "width 0.3s ease",
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: "2rem" }}>
        <h3>Últimas Predicciones</h3>
        <div style={{ overflowX: "auto", marginTop: "1rem" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "var(--bg-card)",
              borderRadius: "var(--radius)",
              overflow: "hidden",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <thead>
              <tr style={{ background: "var(--primary-light)" }}>
                <th
                  style={{
                    padding: "1rem",
                    textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  Sensor
                </th>
                <th
                  style={{
                    padding: "1rem",
                    textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  Fecha
                </th>
                <th
                  style={{
                    padding: "1rem",
                    textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  Flujo
                </th>
                <th
                  style={{
                    padding: "1rem",
                    textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  Congestión
                </th>
                <th
                  style={{
                    padding: "1rem",
                    textAlign: "left",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  Precisión
                </th>
              </tr>
            </thead>
            <tbody>
              {predicciones.slice(0, 10).map((prediccion) => (
                <tr
                  key={prediccion.id}
                  style={{ borderBottom: "1px solid var(--border-light)" }}
                >
                  <td style={{ padding: "1rem" }}>
                    {prediccion.sensor_nombre}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    {new Date(prediccion.fecha_prediccion).toLocaleDateString(
                      "es-ES",
                      {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    {prediccion.flujo_vehicular}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "var(--radius)",
                        fontSize: "0.875rem",
                        fontWeight: "bold",
                        background:
                          prediccion.nivel_congestion === "bajo"
                            ? "var(--accent-success-light)"
                            : prediccion.nivel_congestion === "medio"
                            ? "var(--accent-warning-light)"
                            : "var(--accent-danger-light)",
                        color:
                          prediccion.nivel_congestion === "bajo"
                            ? "var(--accent-success-solid)"
                            : prediccion.nivel_congestion === "medio"
                            ? "var(--accent-warning-solid)"
                            : "var(--accent-danger-solid)",
                      }}
                    >
                      {prediccion.nivel_congestion}
                    </span>
                  </td>
                  <td style={{ padding: "1rem" }}>
                    {(prediccion.precision_modelo * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const TiempoReal = () => {
  const [predicciones, setPredicciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const cargarPrediccionesTiempoReal = async () => {
      try {
        const { prediccionesService } = await import("./services/api");
        const response = await prediccionesService.obtenerTiempoReal();
        setPredicciones(response);
        setLastUpdate(new Date());
      } catch (err) {
        console.error("Error al cargar predicciones en tiempo real:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarPrediccionesTiempoReal();

    // Actualizar cada 30 segundos
    const interval = setInterval(cargarPrediccionesTiempoReal, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading)
    return (
      <div className="container">
        <p>Cargando predicciones en tiempo real...</p>
      </div>
    );

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1>Predicciones en Tiempo Real</h1>
        <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
          Última actualización: {lastUpdate.toLocaleTimeString("es-ES")}
          <div
            style={{
              display: "inline-block",
              width: "8px",
              height: "8px",
              background: "var(--accent-success-solid)",
              borderRadius: "50%",
              marginLeft: "0.5rem",
              animation: "pulse 2s infinite",
            }}
          ></div>
        </div>
      </div>

      {predicciones.length === 0 ? (
        <div
          style={{
            background: "var(--bg-card)",
            padding: "2rem",
            borderRadius: "var(--radius)",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          <p>No hay predicciones recientes disponibles.</p>
          <p style={{ fontSize: "0.9rem" }}>
            Los datos se actualizan automáticamente cada 30 segundos.
          </p>
        </div>
      ) : (
        <div
          className="real-time-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {predicciones.map((prediccion) => (
            <div
              key={prediccion.id}
              style={{
                background: "var(--bg-card)",
                padding: "1.5rem",
                borderRadius: "var(--radius)",
                boxShadow: "var(--shadow-md)",
                border: `2px solid ${
                  prediccion.nivel_congestion === "bajo"
                    ? "var(--accent-success-solid)"
                    : prediccion.nivel_congestion === "medio"
                    ? "var(--accent-warning-solid)"
                    : "var(--accent-danger-solid)"
                }`,
                transition: "transform 0.2s ease",
                cursor: "pointer",
              }}
              onMouseEnter={(e) =>
                (e.target.style.transform = "translateY(-2px)")
              }
              onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "1rem",
                }}
              >
                <h3 style={{ margin: 0, color: "var(--primary-solid)" }}>
                  {prediccion.sensor_nombre}
                </h3>
                <span
                  style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: "var(--radius)",
                    fontSize: "0.8rem",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    background:
                      prediccion.nivel_congestion === "bajo"
                        ? "var(--accent-success-light)"
                        : prediccion.nivel_congestion === "medio"
                        ? "var(--accent-warning-light)"
                        : "var(--accent-danger-light)",
                    color:
                      prediccion.nivel_congestion === "bajo"
                        ? "var(--accent-success-solid)"
                        : prediccion.nivel_congestion === "medio"
                        ? "var(--accent-warning-solid)"
                        : "var(--accent-danger-solid)",
                  }}
                >
                  {prediccion.nivel_congestion}
                </span>
              </div>

              <p
                style={{
                  margin: "0 0 1rem 0",
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                }}
              >
                📍 {prediccion.ubicacion}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Flujo Vehicular
                  </div>
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "var(--primary-solid)",
                    }}
                  >
                    {prediccion.flujo_vehicular}
                  </div>
                  <div
                    style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                  >
                    veh/hora
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Velocidad Promedio
                  </div>
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "var(--accent-success-solid)",
                    }}
                  >
                    {prediccion.velocidad_promedio}
                  </div>
                  <div
                    style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                  >
                    km/h
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "1rem",
                  borderTop: "1px solid var(--border-light)",
                }}
              >
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  Modelo: {prediccion.modelo_utilizado}
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: "bold",
                    color: "var(--accent-warning-solid)",
                  }}
                >
                  Precisión: {(prediccion.precision_modelo * 100).toFixed(1)}%
                </div>
              </div>

              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  marginTop: "0.5rem",
                }}
              >
                {new Date(prediccion.fecha_prediccion).toLocaleString("es-ES")}
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

const Historicas = () => (
  <div className="container">
    <h1>Predicciones Históricas</h1>
    <p>Revisa el historial de predicciones y su precisión.</p>
  </div>
);

const ModelosIA = () => (
  <div className="container">
    <h1>Modelos de IA</h1>
    <p>Gestiona y configura los modelos de inteligencia artificial.</p>
  </div>
);

const RutasOptimas = () => {
  const [rutas, setRutas] = useState([]);
  const [sensores, setSensores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rutaSeleccionada, setRutaSeleccionada] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const { rutasService, sensoresService } = await import("./services/api");
        const [rutasResponse, sensoresResponse] = await Promise.all([
          rutasService.obtenerOptimas(),
          sensoresService.obtenerTodos()
        ]);
        
        // Procesar coordenadas de rutas
        const rutasProcesadas = rutasResponse.data.map(ruta => ({
          ...ruta,
          coordenadas: ruta.puntos_coordenadas ? JSON.parse(ruta.puntos_coordenadas) : null
        }));
        
        setRutas(rutasProcesadas);
        setSensores(sensoresResponse.data);
      } catch (err) {
        console.error("Error al cargar datos:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const handleRutaClick = (ruta) => {
    setRutaSeleccionada(ruta);
  };

  if (loading) {
    return (
      <div className="container">
        <h1>Rutas Óptimas</h1>
        <p>Cargando rutas y sensores...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Rutas Óptimas</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Encuentra las rutas más eficientes para tu destino. Utiliza el mapa interactivo para explorar 
          las diferentes opciones y selecciona la ruta que mejor se adapte a tus necesidades.
        </p>
      </div>

      {/* Importar dinámicamente el componente MapaRutas */}
      <div style={{ marginBottom: '2rem' }}>
        <React.Suspense fallback={<div>Cargando mapa...</div>}>
          <MapaRutasWrapper 
            rutas={rutas}
            sensores={sensores}
            onRutaClick={handleRutaClick}
            altura="600px"
          />
        </React.Suspense>
      </div>

      {/* Lista de rutas óptimas */}
      <div>
        <h2>Lista de Rutas Óptimas ({rutas.length})</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: '1.5rem',
          marginTop: '1.5rem'
        }}>
          {rutas.map((ruta) => (
            <div
              key={ruta.id}
              style={{
                background: 'var(--bg-card)',
                padding: '1.5rem',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-md)',
                border: rutaSeleccionada?.id === ruta.id ? 
                  '2px solid var(--primary-solid)' : 
                  '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onClick={() => handleRutaClick(ruta)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleRutaClick(ruta);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Seleccionar ruta ${ruta.nombre}`}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem'
              }}>
                <h3 style={{ 
                  margin: 0, 
                  color: 'var(--primary-solid)',
                  fontSize: '1.2rem'
                }}>
                  {ruta.nombre}
                  {ruta.favorita && (
                    <span style={{ marginLeft: '0.5rem', color: 'var(--accent-warning-solid)' }}>
                      ⭐
                    </span>
                  )}
                </h3>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: 'var(--radius)',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  background: 'var(--primary-light)',
                  color: 'var(--primary-solid)'
                }}>
                  Óptima
                </span>
              </div>

              <div style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                  <strong>Origen:</strong> {ruta.origen}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                  <strong>Destino:</strong> {ruta.destino}
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: 'var(--primary-solid)' 
                  }}>
                    {ruta.distancia}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    km
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: 'var(--accent-success-solid)' 
                  }}>
                    {ruta.tiempo_estimado}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    min
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '1rem', 
                    fontWeight: 'bold',
                    color: ruta.nivel_trafico === 'bajo' ? 'var(--accent-success-solid)' :
                          ruta.nivel_trafico === 'medio' ? 'var(--accent-warning-solid)' :
                          'var(--accent-danger-solid)'
                  }}>
                    {ruta.nivel_trafico || 'medio'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    tráfico
                  </div>
                </div>
              </div>

              {ruta.descripcion && (
                <p style={{ 
                  margin: '1rem 0 0 0', 
                  fontSize: '0.85rem', 
                  color: 'var(--text-muted)',
                  fontStyle: 'italic',
                  borderTop: '1px solid var(--border-light)',
                  paddingTop: '1rem'
                }}>
                  {ruta.descripcion}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {rutaSeleccionada && (
        <div 
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            background: 'var(--bg-card)',
            padding: '1rem',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-xl)',
            border: '2px solid var(--primary-solid)',
            maxWidth: '300px',
            zIndex: 1000
          }}
          role="status"
          aria-live="polite"
        >
          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-solid)' }}>
            Ruta Seleccionada
          </h4>
          <p style={{ margin: '0', fontSize: '0.9rem', fontWeight: '600' }}>
            {rutaSeleccionada.nombre}
          </p>
          <button
            onClick={() => setRutaSeleccionada(null)}
            style={{
              position: 'absolute',
              top: '0.5rem',
              right: '0.5rem',
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: '0.25rem'
            }}
            aria-label="Cerrar información de ruta seleccionada"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

const RutasAlternativas = () => {
  const [rutas, setRutas] = useState([]);
  const [sensores, setSensores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const { rutasService, sensoresService } = await import("./services/api");
        const [rutasResponse, sensoresResponse] = await Promise.all([
          rutasService.obtenerAlternativas(),
          sensoresService.obtenerTodos()
        ]);
        
        const rutasProcesadas = rutasResponse.data.map(ruta => ({
          ...ruta,
          coordenadas: ruta.puntos_coordenadas ? JSON.parse(ruta.puntos_coordenadas) : null
        }));
        
        setRutas(rutasProcesadas);
        setSensores(sensoresResponse.data);
      } catch (err) {
        console.error("Error al cargar datos:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  if (loading) {
    return (
      <div className="container">
        <h1>Rutas Alternativas</h1>
        <p>Cargando rutas alternativas...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Rutas Alternativas</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Explora rutas alternativas cuando las principales estén congestionadas. 
          Estas rutas pueden ser más largas pero ofrecen mejor fluidez de tráfico.
        </p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <Suspense fallback={<div>Cargando mapa...</div>}>
          <MapaRutasWrapper 
            rutas={rutas}
            sensores={sensores}
            altura="600px"
          />
        </Suspense>
      </div>

      {rutas.length === 0 ? (
        <div style={{
          background: 'var(--bg-card)',
          padding: '2rem',
          borderRadius: 'var(--radius)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No se encontraron rutas alternativas en este momento.
          </p>
        </div>
      ) : (
        <div>
          <h2>Rutas Alternativas Disponibles ({rutas.length})</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1rem',
            marginTop: '1rem'
          }}>
            {rutas.map((ruta) => (
              <div
                key={ruta.id}
                style={{
                  background: 'var(--bg-card)',
                  padding: '1.5rem',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--border)'
                }}
              >
                <h3 style={{ 
                  margin: '0 0 1rem 0', 
                  color: 'var(--accent-success-solid)' 
                }}>
                  {ruta.nombre}
                </h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <p><strong>Desde:</strong> {ruta.origen}</p>
                  <p><strong>Hasta:</strong> {ruta.destino}</p>
                  <p><strong>Distancia:</strong> {ruta.distancia} km</p>
                  <p><strong>Tiempo:</strong> {ruta.tiempo_estimado} min</p>
                  <p><strong>Tráfico:</strong> {ruta.nivel_trafico || 'medio'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const RutasFavoritas = () => {
  const [rutas, setRutas] = useState([]);
  const [sensores, setSensores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const { rutasService, sensoresService } = await import("./services/api");
        const [rutasResponse, sensoresResponse] = await Promise.all([
          rutasService.obtenerTodas(),
          sensoresService.obtenerTodos()
        ]);
        
        // Filtrar solo rutas favoritas
        const rutasFavoritas = rutasResponse.data.filter(ruta => ruta.favorita);
        const rutasProcesadas = rutasFavoritas.map(ruta => ({
          ...ruta,
          coordenadas: ruta.puntos_coordenadas ? JSON.parse(ruta.puntos_coordenadas) : null
        }));
        
        setRutas(rutasProcesadas);
        setSensores(sensoresResponse.data);
      } catch (err) {
        console.error("Error al cargar datos:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const toggleFavorita = async (rutaId, esFavorita) => {
    try {
      const { rutasService } = await import("./services/api");
      await rutasService.marcarFavorita(rutaId, !esFavorita);
      
      // Actualizar estado local
      setRutas(rutas.map(ruta => 
        ruta.id === rutaId ? { ...ruta, favorita: !esFavorita } : ruta
      ).filter(ruta => ruta.favorita)); // Mantener solo favoritas
    } catch (err) {
      console.error("Error al actualizar favorita:", err);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1>Rutas Favoritas</h1>
        <p>Cargando rutas favoritas...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Rutas Favoritas</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Gestiona tus rutas favoritas y accede rápidamente a las que más utilizas. 
          Aquí puedes ver todas las rutas que has marcado como favoritas.
        </p>
      </div>

      {rutas.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <Suspense fallback={<div>Cargando mapa...</div>}>
            <MapaRutasWrapper 
              rutas={rutas}
              sensores={sensores}
              altura="600px"
            />
          </Suspense>
        </div>
      )}

      {rutas.length === 0 ? (
        <div style={{
          background: 'var(--bg-card)',
          padding: '3rem',
          borderRadius: 'var(--radius)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⭐</div>
          <h3 style={{ color: 'var(--text-muted)', margin: '0 0 1rem 0' }}>
            No tienes rutas favoritas
          </h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 1.5rem 0' }}>
            Explora las rutas disponibles y marca tus favoritas para acceder rápidamente.
          </p>
          <button
            style={{
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: 'var(--radius)',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            onClick={() => window.location.href = '/rutas'}
          >
            Explorar Rutas
          </button>
        </div>
      ) : (
        <div>
          <h2>Tus Rutas Favoritas ({rutas.length})</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '1.5rem',
            marginTop: '1rem'
          }}>
            {rutas.map((ruta) => (
              <div
                key={ruta.id}
                style={{
                  background: 'var(--bg-card)',
                  padding: '1.5rem',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow-md)',
                  border: '2px solid var(--accent-warning-light)',
                  position: 'relative'
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem'
                }}>
                  <button
                    onClick={() => toggleFavorita(ruta.id, ruta.favorita)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      padding: '0.25rem'
                    }}
                    aria-label="Quitar de favoritas"
                    title="Click para quitar de favoritas"
                  >
                    ⭐
                  </button>
                </div>

                <h3 style={{ 
                  margin: '0 2rem 1rem 0', 
                  color: 'var(--accent-warning-solid)',
                  fontSize: '1.2rem'
                }}>
                  {ruta.nombre}
                </h3>

                <div style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                    <strong>Origen:</strong> {ruta.origen}
                  </p>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                    <strong>Destino:</strong> {ruta.destino}
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      fontSize: '1.3rem', 
                      fontWeight: 'bold', 
                      color: 'var(--primary-solid)' 
                    }}>
                      {ruta.distancia}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      km
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      fontSize: '1.3rem', 
                      fontWeight: 'bold', 
                      color: 'var(--accent-success-solid)' 
                    }}>
                      {ruta.tiempo_estimado}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      min
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      fontSize: '0.9rem', 
                      fontWeight: 'bold',
                      textTransform: 'capitalize',
                      color: ruta.nivel_trafico === 'bajo' ? 'var(--accent-success-solid)' :
                            ruta.nivel_trafico === 'medio' ? 'var(--accent-warning-solid)' :
                            'var(--accent-danger-solid)'
                    }}>
                      {ruta.nivel_trafico || 'medio'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      tráfico
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  borderTop: '1px solid var(--border-light)',
                  paddingTop: '1rem'
                }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius)',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    background: ruta.tipo === 'optima' ? 'var(--primary-light)' : 'var(--accent-success-light)',
                    color: ruta.tipo === 'optima' ? 'var(--primary-solid)' : 'var(--accent-success-solid)'
                  }}>
                    {ruta.tipo}
                  </span>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius)',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    background: 'var(--accent-warning-light)',
                    color: 'var(--accent-warning-solid)'
                  }}>
                    ⭐ Favorita
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MapaSensores = () => {
  const [sensores, setSensores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState("todos");

  useEffect(() => {
    const cargarSensores = async () => {
      try {
        const { sensoresService } = await import("./services/api");
        const response = await sensoresService.obtenerTodos();
        setSensores(response);
      } catch (err) {
        console.error("Error al cargar sensores:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarSensores();
  }, []);

  const sensoresFiltrados =
    filtroEstado === "todos"
      ? sensores
      : sensores.filter((sensor) => sensor.estado === filtroEstado);

  const actualizarEstadoSensor = async (id, nuevoEstado) => {
    try {
      const { sensoresService } = await import("./services/api");
      await sensoresService.actualizarEstado(id, nuevoEstado);

      // Actualizar estado local
      setSensores(
        sensores.map((sensor) =>
          sensor.id === id ? { ...sensor, estado: nuevoEstado } : sensor
        )
      );
    } catch (err) {
      console.error("Error al actualizar estado del sensor:", err);
      alert("Error al actualizar el estado del sensor");
    }
  };

  if (loading)
    return (
      <div className="container">
        <p>Cargando mapa de sensores...</p>
      </div>
    );

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1>Mapa de Sensores</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <label
            htmlFor="filtro-estado"
            style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}
          >
            Filtrar por estado:
          </label>
          <select
            id="filtro-estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              background: "var(--bg-card)",
              color: "var(--text)",
            }}
          >
            <option value="todos">Todos</option>
            <option value="activo">Activos</option>
            <option value="mantenimiento">En Mantenimiento</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>
      </div>

      {/* Simulación de mapa con cuadrícula */}
      <div
        style={{
          background: "var(--bg-card)",
          borderRadius: "var(--radius)",
          padding: "2rem",
          marginBottom: "2rem",
          boxShadow: "var(--shadow-md)",
          minHeight: "400px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "1rem",
            left: "1rem",
            background: "rgba(255,255,255,0.9)",
            padding: "1rem",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <h4 style={{ margin: "0 0 0.5rem 0" }}>Leyenda</h4>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              fontSize: "0.85rem",
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  background: "var(--accent-success-solid)",
                  borderRadius: "50%",
                }}
              ></div>
              <span>Activo</span>
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  background: "var(--accent-warning-solid)",
                  borderRadius: "50%",
                }}
              ></div>
              <span>Mantenimiento</span>
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  background: "var(--accent-danger-solid)",
                  borderRadius: "50%",
                }}
              ></div>
              <span>Inactivo</span>
            </div>
          </div>
        </div>

        {/* Cuadrícula del mapa */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
            linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
          `,
            backgroundSize: "40px 40px",
            opacity: 0.3,
          }}
        ></div>

        {/* Sensores en el mapa */}
        {sensoresFiltrados.map((sensor, index) => (
          <div
            key={sensor.id}
            style={{
              position: "absolute",
              left: `${20 + (index % 4) * 200}px`,
              top: `${80 + Math.floor(index / 4) * 80}px`,
              cursor: "pointer",
              transform: "translate(-50%, -50%)",
            }}
            title={`${sensor.nombre} - ${sensor.ubicacion}`}
          >
            <div
              style={{
                width: "20px",
                height: "20px",
                background:
                  sensor.estado === "activo"
                    ? "var(--accent-success-solid)"
                    : sensor.estado === "mantenimiento"
                    ? "var(--accent-warning-solid)"
                    : "var(--accent-danger-solid)",
                borderRadius: "50%",
                border: "3px solid white",
                boxShadow: "var(--shadow-md)",
                animation:
                  sensor.estado === "activo" ? "pulse 2s infinite" : "none",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                top: "25px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(0,0,0,0.8)",
                color: "white",
                padding: "0.5rem",
                borderRadius: "var(--radius)",
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
                opacity: 0,
                transition: "opacity 0.2s ease",
                pointerEvents: "none",
              }}
              className="sensor-tooltip"
            >
              <strong>{sensor.nombre}</strong>
              <br />
              {sensor.ubicacion}
              <br />
              Estado: {sensor.estado}
            </div>
          </div>
        ))}
      </div>

      {/* Lista de sensores */}
      <div>
        <h3>Lista de Sensores ({sensoresFiltrados.length})</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          {sensoresFiltrados.map((sensor) => (
            <div
              key={sensor.id}
              style={{
                background: "var(--bg-card)",
                padding: "1.5rem",
                borderRadius: "var(--radius)",
                boxShadow: "var(--shadow-md)",
                border: `2px solid ${
                  sensor.estado === "activo"
                    ? "var(--accent-success-solid)"
                    : sensor.estado === "mantenimiento"
                    ? "var(--accent-warning-solid)"
                    : "var(--accent-danger-solid)"
                }`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "1rem",
                }}
              >
                <h4 style={{ margin: 0, color: "var(--primary-solid)" }}>
                  {sensor.nombre}
                </h4>
                <span
                  style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: "var(--radius)",
                    fontSize: "0.75rem",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    background:
                      sensor.estado === "activo"
                        ? "var(--accent-success-light)"
                        : sensor.estado === "mantenimiento"
                        ? "var(--accent-warning-light)"
                        : "var(--accent-danger-light)",
                    color:
                      sensor.estado === "activo"
                        ? "var(--accent-success-solid)"
                        : sensor.estado === "mantenimiento"
                        ? "var(--accent-warning-solid)"
                        : "var(--accent-danger-solid)",
                  }}
                >
                  {sensor.estado}
                </span>
              </div>

              <p
                style={{
                  margin: "0 0 1rem 0",
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                }}
              >
                📍 {sensor.ubicacion}
              </p>

              <div
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                  marginBottom: "1rem",
                }}
              >
                <div>
                  <strong>Tipo:</strong> {sensor.tipo}
                </div>
                <div>
                  <strong>Coordenadas:</strong> {sensor.latitud},{" "}
                  {sensor.longitud}
                </div>
                {sensor.ultima_lectura && (
                  <div>
                    <strong>Última lectura:</strong>{" "}
                    {new Date(sensor.ultima_lectura).toLocaleString("es-ES")}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button
                  onClick={() => actualizarEstadoSensor(sensor.id, "activo")}
                  disabled={sensor.estado === "activo"}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "var(--radius)",
                    border: "none",
                    background:
                      sensor.estado === "activo"
                        ? "var(--border)"
                        : "var(--accent-success-solid)",
                    color:
                      sensor.estado === "activo"
                        ? "var(--text-muted)"
                        : "white",
                    cursor:
                      sensor.estado === "activo" ? "not-allowed" : "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  Activar
                </button>
                <button
                  onClick={() =>
                    actualizarEstadoSensor(sensor.id, "mantenimiento")
                  }
                  disabled={sensor.estado === "mantenimiento"}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "var(--radius)",
                    border: "none",
                    background:
                      sensor.estado === "mantenimiento"
                        ? "var(--border)"
                        : "var(--accent-warning-solid)",
                    color:
                      sensor.estado === "mantenimiento"
                        ? "var(--text-muted)"
                        : "white",
                    cursor:
                      sensor.estado === "mantenimiento"
                        ? "not-allowed"
                        : "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  Mantenimiento
                </button>
                <button
                  onClick={() => actualizarEstadoSensor(sensor.id, "inactivo")}
                  disabled={sensor.estado === "inactivo"}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "var(--radius)",
                    border: "none",
                    background:
                      sensor.estado === "inactivo"
                        ? "var(--border)"
                        : "var(--accent-danger-solid)",
                    color:
                      sensor.estado === "inactivo"
                        ? "var(--text-muted)"
                        : "white",
                    cursor:
                      sensor.estado === "inactivo" ? "not-allowed" : "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  Desactivar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .sensor-tooltip {
          opacity: 0 !important;
        }
        div:hover .sensor-tooltip {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
};

const EstadoSensores = () => (
  <div className="container">
    <h1>Estado de Sensores</h1>
    <p>Monitorea el estado operativo de todos los sensores.</p>
  </div>
);

const MantenimientoSensores = () => (
  <div className="container">
    <h1>Mantenimiento de Sensores</h1>
    <p>Programa y gestiona el mantenimiento de sensores.</p>
  </div>
);

const PerfilUsuario = () => (
  <div className="container">
    <h1>Perfil de Usuario</h1>
    <p>Configura tu perfil y preferencias personales.</p>
  </div>
);

const Notificaciones = () => (
  <div className="container">
    <h1>Configuración de Notificaciones</h1>
    <p>Gestiona tus preferencias de notificaciones.</p>
  </div>
);

const ConfiguracionSistema = () => (
  <div className="container">
    <h1>Configuración del Sistema</h1>
    <p>Ajusta los parámetros generales del sistema.</p>
  </div>
);

const GuiasUsuario = () => (
  <div className="container">
    <h1>Guías de Usuario</h1>
    <p>Consulta las guías detalladas para usar el sistema.</p>
  </div>
);

const FAQ = () => (
  <div className="container">
    <h1>Preguntas Frecuentes</h1>
    <p>Encuentra respuestas a las preguntas más comunes.</p>
  </div>
);

const Contacto = () => (
  <div className="container">
    <h1>Contacto y Soporte</h1>
    <p>Información de contacto y canales de soporte técnico.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          {/* Subrutas de Inicio */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="estadisticas" element={<Estadisticas />} />

          {/* Rutas principales y subrutas de Predicciones */}
          <Route path="predicciones" element={<Predicciones />} />
          <Route path="predicciones/tiempo-real" element={<TiempoReal />} />
          <Route path="predicciones/historicas" element={<Historicas />} />
          <Route path="predicciones/modelos" element={<ModelosIA />} />

          {/* Rutas principales y subrutas de Rutas */}
          <Route path="rutas" element={<Rutas />} />
          <Route path="rutas/optimas" element={<RutasOptimas />} />
          <Route path="rutas/alternativas" element={<RutasAlternativas />} />
          <Route path="rutas/favoritas" element={<RutasFavoritas />} />

          {/* Rutas principales y subrutas de Sensores */}
          <Route path="sensores" element={<Sensores />} />
          <Route path="sensores/mapa" element={<MapaSensores />} />
          <Route path="sensores/estado" element={<EstadoSensores />} />
          <Route
            path="sensores/mantenimiento"
            element={<MantenimientoSensores />}
          />

          {/* Rutas principales y subrutas de Configuración */}
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="configuracion/usuario" element={<PerfilUsuario />} />
          <Route
            path="configuracion/notificaciones"
            element={<Notificaciones />}
          />
          <Route
            path="configuracion/sistema"
            element={<ConfiguracionSistema />}
          />

          {/* Rutas principales y subrutas de Ayuda */}
          <Route path="ayuda" element={<Ayuda />} />
          <Route path="ayuda/guias" element={<GuiasUsuario />} />
          <Route path="ayuda/faq" element={<FAQ />} />
          <Route path="ayuda/contacto" element={<Contacto />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

// Estilos para el spinner
const spinnerStyles = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// Agregar estilos al head
if (!document.querySelector('#spinner-styles')) {
  const style = document.createElement('style');
  style.id = 'spinner-styles';
  style.textContent = spinnerStyles;
  document.head.appendChild(style);
}
