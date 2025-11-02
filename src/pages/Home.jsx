import "./Home.css";
import { useState, useEffect, lazy, Suspense } from "react";
import { sensoresService, prediccionesService, rutasService, estadisticasService, dashboardService } from '../services/api';

// Cargar MapaRutas dinámicamente
const MapaRutas = lazy(() => import('../components/MapaRutas'));

// Wrapper para MapaRutas
const MapaRutasWrapper = ({ rutas, sensores, altura = '400px' }) => {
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
        <div style={{ textAlign: 'center' }}>
          <p>Cargando mapa del sistema...</p>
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
        altura={altura}
        mostrarControles={false}
      />
    </Suspense>
  );
};

export default function Home() {
  const [estadisticas, setEstadisticas] = useState(null);
  const [rutas, setRutas] = useState([]);
  const [sensores, setSensores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resumenDashboard, setResumenDashboard] = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [rendimiento, setRendimiento] = useState(null);
  const [tendencias, setTendencias] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // Importar servicios dinámicamente
        const { estadisticasService, rutasService, sensoresService } = await import("../services/api");
        
        const [estadisticasResponse, rutasResponse, sensoresResponse] = await Promise.all([
          estadisticasService.obtenerGenerales(),
          rutasService.obtenerTodas(),
          sensoresService.obtenerTodos()
        ]);
        
        setEstadisticas(estadisticasResponse.data);
        
        // Procesar rutas para el mapa (solo las primeras 3 para no sobrecargar)
        const rutasProcesadas = rutasResponse.data.slice(0, 3).map(ruta => ({
          ...ruta,
          coordenadas: ruta.puntos_coordenadas ? JSON.parse(ruta.puntos_coordenadas) : null
        }));
        
        setRutas(rutasProcesadas);
        setSensores(sensoresResponse.data);
      } catch (err) {
        console.error("Error al cargar datos del dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  useEffect(() => {
    const cargarDashboardAvanzado = async () => {
      try {
        setLoadingDashboard(true);
        
        const [resumenResponse, alertasResponse, rendimientoResponse, tendenciasResponse] = await Promise.all([
          dashboardService.obtenerResumen(),
          dashboardService.obtenerAlertas(),
          dashboardService.obtenerRendimiento(),
          estadisticasService.obtenerTendencias()
        ]);
        
        setResumenDashboard(resumenResponse.data);
        setAlertas(alertasResponse.data.alertas || []);
        setRendimiento(rendimientoResponse.data);
        setTendencias(tendenciasResponse.data);
      } catch (err) {
        console.error("Error al cargar dashboard avanzado:", err);
      } finally {
        setLoadingDashboard(false);
      }
    };

    cargarDashboardAvanzado();
    
    // Actualizar cada 30 segundos
    const interval = setInterval(cargarDashboardAvanzado, 30000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="container">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <h2 id="hero-title">
            TrafiPredict - Sistema Inteligente de Tráfico
          </h2>
          <p className="hero-sub">
            Monitoreo en tiempo real del tráfico de Madrid con IA avanzada. 
            Optimizamos rutas y reducimos congestión para una ciudad más eficiente.
          </p>
          <div className="hero-ctas">
            <a 
              href="/predicciones/tiempo-real" 
              className="btn primary"
              role="button"
              aria-label="Ver predicciones de tráfico en tiempo real"
            >
              Ver Tráfico en Vivo
            </a>
            <a 
              href="/rutas/optimas" 
              className="btn outline"
              role="button"
              aria-label="Explorar rutas optimizadas"
            >
              Rutas Óptimas
            </a>
            <a 
              href="/sensores/mapa" 
              className="btn ghost"
              role="button"
              aria-label="Ver mapa de sensores de la ciudad"
            >
              Mapa de Sensores
            </a>
          </div>
        </div>
        <div className="hero-aside" aria-hidden="true">
          {loading ? (
            <>
              <div className="stat loading">
                <div className="stat-value">...</div>
                <div className="stat-label">Cargando</div>
              </div>
              <div className="stat loading">
                <div className="stat-value">...</div>
                <div className="stat-label">Datos</div>
              </div>
            </>
          ) : estadisticas ? (
            <>
              <div className="stat">
                <div className="stat-value">
                  {estadisticas.sensores && estadisticas.sensores.activo ? 
                    Math.round((estadisticas.sensores.activo / (estadisticas.sensores.activo + (estadisticas.sensores.mantenimiento || 0) + (estadisticas.sensores.inactivo || 0))) * 100) : 95}%
                </div>
                <div className="stat-label">Sensores Activos</div>
              </div>
              <div className="stat">
                <div className="stat-value">24/7</div>
                <div className="stat-label">Monitoreo</div>
              </div>
            </>
          ) : (
            <>
              <div className="stat error">
                <div className="stat-value">!</div>
                <div className="stat-label">Error</div>
              </div>
              <div className="stat">
                <div className="stat-value">24/7</div>
                <div className="stat-label">Respaldo</div>
              </div>
            </>
          )}
        </div>
      </section>

      <div className="grid">
        <article className="content" role="main">
          <h3>Sobre el sistema</h3>
          <p>
            Este sistema combina modelos de IA con información en tiempo real
            para estimar niveles de congestión y proponer rutas alternativas.
            Está diseñado para reducir tiempos de viaje y mejorar la fluidez del
            tráfico urbano.
          </p>

          <section className="modules">
            <h4>Funciones principales del sistema</h4>
            <div className="feature-grid">
              <div className="feature-card" tabIndex="0">
                <div className="feature-icon" aria-hidden="true">📊</div>
                <h5>Predicciones Inteligentes</h5>
                <p>
                  Algoritmos de IA analizan {!loading && estadisticas ? '288+' : 'miles de'} predicciones 
                  diarias para anticipar congestión y optimizar flujo vehicular
                </p>
                <div className="feature-stats">
                  <span className="feature-stat">
                    <strong>75-95%</strong> precisión
                  </span>
                  <span className="feature-stat">
                    <strong>24h</strong> anticipación
                  </span>
                </div>
              </div>
              <div className="feature-card" tabIndex="0">
                <div className="feature-icon" aria-hidden="true">🗺️</div>
                <h5>Rutas Optimizadas</h5>
                <p>
                  Sistema de navegación inteligente con {!loading && rutas.length ? rutas.length : '8+'} rutas 
                  principales monitoreadas constantemente para ofrecer alternativas eficientes
                </p>
                <div className="feature-stats">
                  <span className="feature-stat">
                    <strong>30%</strong> menos tiempo
                  </span>
                  <span className="feature-stat">
                    <strong>Real-time</strong> updates
                  </span>
                </div>
              </div>
              <div className="feature-card" tabIndex="0">
                <div className="feature-icon" aria-hidden="true">📡</div>
                <h5>Red de Sensores</h5>
                <p>
                  {!loading && sensores.length ? sensores.length : '15+'} sensores estratégicamente 
                  ubicados por Madrid capturan datos de flujo, velocidad y congestión en tiempo real
                </p>
                <div className="feature-stats">
                  <span className="feature-stat">
                    <strong>{!loading && estadisticas?.sensores?.activo || '13'}</strong> activos
                  </span>
                  <span className="feature-stat">
                    <strong>5min</strong> actualización
                  </span>
                </div>
              </div>
              <div className="feature-card" tabIndex="0">
                <div className="feature-icon" aria-hidden="true">📈</div>
                <h5>Análisis y Reportes</h5>
                <p>
                  Dashboard completo con métricas de rendimiento, estadísticas históricas 
                  y reportes detallados para optimización continua del tráfico
                </p>
                <div className="feature-stats">
                  <span className="feature-stat">
                    <strong>Tiempo real</strong> datos
                  </span>
                  <span className="feature-stat">
                    <strong>API</strong> integrada
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="stats-section">
            <h4>Estadísticas del sistema</h4>
            {loading ? (
              <div className="stats-grid">
                <div className="stat-card loading">
                  <div className="stat-number">...</div>
                  <div className="stat-desc">Cargando datos</div>
                </div>
              </div>
            ) : estadisticas ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-number">{estadisticas.usuarios_activos || 0}</div>
                  <div className="stat-desc">Usuarios activos</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{estadisticas.rutas_favoritas || 0}</div>
                  <div className="stat-desc">Rutas favoritas</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">
                    {estadisticas.sensores ? estadisticas.sensores.activo || 0 : 0}
                  </div>
                  <div className="stat-desc">Sensores activos</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{estadisticas.predicciones_hoy || 0}</div>
                  <div className="stat-desc">Predicciones hoy</div>
                </div>
              </div>
            ) : (
              <div className="stats-grid">
                <div className="stat-card error">
                  <div className="stat-number">Error</div>
                  <div className="stat-desc">No se pudieron cargar las estadísticas</div>
                </div>
              </div>
            )}
          </section>

          {/* Dashboard Avanzado */}
          <section className="dashboard-section">
            <h4>Dashboard de Control</h4>
            {loadingDashboard ? (
              <div className="dashboard-loading">
                <p>Cargando dashboard avanzado...</p>
                <div className="spinner"></div>
              </div>
            ) : (
              <div className="dashboard-grid">
                {/* Resumen Operacional */}
                {resumenDashboard && (
                  <div className="dashboard-card">
                    <h5>Resumen Operacional</h5>
                    <div className="dashboard-stats">
                      <div className="dashboard-stat">
                        <span className="stat-value">{resumenDashboard.resumen_operacional?.sensores_activos || 0}</span>
                        <span className="stat-label">Sensores Activos</span>
                      </div>
                      <div className="dashboard-stat">
                        <span className="stat-value">{resumenDashboard.resumen_operacional?.rutas_activas || 0}</span>
                        <span className="stat-label">Rutas Monitoreadas</span>
                      </div>
                      <div className="dashboard-stat">
                        <span className="stat-value">{resumenDashboard.resumen_operacional?.predicciones_hoy || 0}</span>
                        <span className="stat-label">Predicciones Hoy</span>
                      </div>
                      <div className="dashboard-stat">
                        <span className="stat-value">
                          {resumenDashboard.resumen_operacional?.trafico_promedio_hoy ? 
                            Math.round(resumenDashboard.resumen_operacional.trafico_promedio_hoy) : 'N/A'}
                        </span>
                        <span className="stat-label">Tráfico Promedio</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Alertas del Sistema */}
                <div className="dashboard-card">
                  <h5>Alertas del Sistema</h5>
                  <div className="alertas-container">
                    {alertas.length > 0 ? (
                      <ul className="alertas-list">
                        {alertas.slice(0, 5).map((alerta, index) => (
                          <li key={index} className={`alerta alerta-${alerta.prioridad}`}>
                            <span className="alerta-tipo">{alerta.tipo.replace('_', ' ')}</span>
                            <span className="alerta-mensaje">{alerta.mensaje}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="no-alertas">
                        <span>✅ Sistema funcionando correctamente</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Rendimiento del Sistema */}
                {rendimiento && (
                  <div className="dashboard-card">
                    <h5>Rendimiento del Sistema</h5>
                    <div className="rendimiento-stats">
                      <div className="rendimiento-stat">
                        <span className="stat-label">Cobertura de Sensores</span>
                        <span className="stat-value">
                          {rendimiento.eficiencia_sistema?.cobertura_sensores || 0}%
                        </span>
                      </div>
                      <div className="rendimiento-stat">
                        <span className="stat-label">Disponibilidad</span>
                        <span className="stat-value">
                          {rendimiento.eficiencia_sistema?.disponibilidad_sistema || 'N/A'}
                        </span>
                      </div>
                      <div className="rendimiento-stat">
                        <span className="stat-label">Tiempo de Respuesta</span>
                        <span className="stat-value">
                          {rendimiento.eficiencia_sistema?.tiempo_respuesta_promedio || 'N/A'}
                        </span>
                      </div>
                      <div className="rendimiento-stat">
                        <span className="stat-label">Última Actualización</span>
                        <span className="stat-value">
                          {rendimiento.metricas_rendimiento?.ultima_actualizacion ? 
                            new Date(rendimiento.metricas_rendimiento.ultima_actualizacion).toLocaleTimeString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tendencias de Tráfico */}
                {tendencias && (
                  <div className="dashboard-card tendencias">
                    <h5>Tendencias de Tráfico</h5>
                    <div className="tendencias-content">
                      {tendencias.horas_pico && tendencias.horas_pico.length > 0 && (
                        <div className="horas-pico">
                          <h6>Horas Pico</h6>
                          <div className="horas-list">
                            {tendencias.horas_pico.slice(0, 3).map((hora, index) => (
                              <div key={index} className="hora-pico">
                                <span className="hora">{hora.hora}:00</span>
                                <span className="nivel">Nivel {Math.round(hora.promedio_trafico)}</span>
                                <span className="periodo">{hora.periodo}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {tendencias.tendencias_semanales && tendencias.tendencias_semanales.length > 0 && (
                        <div className="tendencia-semanal">
                          <h6>Promedio Semanal</h6>
                          <div className="dias-semana">
                            {tendencias.tendencias_semanales.map((dia, index) => (
                              <div key={index} className="dia-stat">
                                <span className="dia-nombre">{dia.dia_semana.slice(0, 3)}</span>
                                <span className="dia-nivel">{Math.round(dia.promedio_trafico)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Sección del mapa del sistema */}
          <section className="map-section">
            <h4>Vista general del sistema</h4>
            <p style={{ 
              fontSize: '0.9rem', 
              color: 'var(--text-muted)', 
              marginBottom: '1rem' 
            }}>
              Mapa interactivo que muestra las rutas principales y la ubicación de los sensores de tráfico
            </p>
            <div className="map-container">
              <MapaRutasWrapper 
                rutas={rutas}
                sensores={sensores}
                altura="450px"
              />
            </div>
            {!loading && rutas.length > 0 && (
              <div className="map-info" style={{ 
                marginTop: '1rem', 
                fontSize: '0.85rem', 
                color: 'var(--text-muted)',
                textAlign: 'center'
              }}>
                Mostrando {rutas.length} rutas principales y {sensores.length} sensores activos
              </div>
            )}
          </section>
        </article>

        <aside
          className="sidebar"
          role="complementary"
          aria-labelledby="sidebar-title"
        >
          <section className="news-section">
            <h4 id="sidebar-title">Estado del Sistema</h4>
            
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Verificando estado del sistema...</p>
              </div>
            ) : estadisticas ? (
              <div className="system-overview">
                <div className="overview-item success">
                  <span className="overview-icon" aria-hidden="true">✅</span>
                  <div className="overview-content">
                    <strong>Sistema Operativo</strong>
                    <p>Todos los servicios funcionando correctamente</p>
                  </div>
                </div>
                
                <div className="overview-stats">
                  <div className="mini-stat">
                    <span className="mini-stat-value">{estadisticas.sensores?.activo || 0}</span>
                    <span className="mini-stat-label">Sensores Activos</span>
                  </div>
                  <div className="mini-stat">
                    <span className="mini-stat-value">{estadisticas.usuarios_activos || 0}</span>
                    <span className="mini-stat-label">Usuarios</span>
                  </div>
                  <div className="mini-stat">
                    <span className="mini-stat-value">{estadisticas.rutas_favoritas || 0}</span>
                    <span className="mini-stat-label">Rutas Fav.</span>
                  </div>
                  <div className="mini-stat">
                    <span className="mini-stat-value">{estadisticas.predicciones_hoy || 0}</span>
                    <span className="mini-stat-label">Predicciones</span>
                  </div>
                </div>

                {estadisticas.sensores && estadisticas.sensores.mantenimiento > 0 && (
                  <div className="overview-item warning">
                    <span className="overview-icon" aria-hidden="true">⚠️</span>
                    <div className="overview-content">
                      <strong>Mantenimiento Programado</strong>
                      <p>{estadisticas.sensores.mantenimiento} sensores en mantenimiento</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="error-state">
                <span className="error-icon" aria-hidden="true">❌</span>
                <p>Error conectando con el sistema</p>
                <button 
                  className="btn outline small"
                  onClick={() => window.location.reload()}
                  aria-label="Recargar página para intentar reconectar"
                >
                  Reintentar
                </button>
              </div>
            )}
          </section>

          <section className="quick-actions">
            <h5>Acciones Rápidas</h5>
            <div className="action-buttons">
              <a 
                href="/predicciones/tiempo-real" 
                className="action-btn primary"
                aria-label="Ver tráfico en tiempo real"
              >
                <span className="action-icon" aria-hidden="true">🚦</span>
                <span>Tráfico en Vivo</span>
              </a>
              <a 
                href="/rutas/optimas" 
                className="action-btn secondary"
                aria-label="Buscar ruta óptima"
              >
                <span className="action-icon" aria-hidden="true">🗺️</span>
                <span>Ruta Óptima</span>
              </a>
              <a 
                href="/sensores/mapa" 
                className="action-btn tertiary"
                aria-label="Ver mapa de sensores"
              >
                <span className="action-icon" aria-hidden="true">📍</span>
                <span>Sensores</span>
              </a>
            </div>
          </section>

          <section className="help-box">
            <h5>Información del Sistema</h5>
            <div className="help-content">
              <div className="help-item">
                <strong>Cobertura:</strong> Madrid y área metropolitana
              </div>
              <div className="help-item">
                <strong>Actualización:</strong> Cada 5 minutos
              </div>
              <div className="help-item">
                <strong>Precisión:</strong> 75-95% según condiciones
              </div>
              <div className="help-item">
                <strong>Soporte:</strong> 24/7 disponible
              </div>
            </div>
            <a 
              href="/ayuda" 
              className="btn outline small"
              aria-label="Ir a la sección de ayuda completa"
            >
              Más Información
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
