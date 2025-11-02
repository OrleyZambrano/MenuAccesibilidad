import "./Rutas.css";

export default function Rutas() {
  const rutasGuardadas = [
    {
      id: 1,
      nombre: "Casa → Trabajo",
      origen: "Residencial Los Pinos",
      destino: "Distrito Financiero",
      distancia: "12.4 km",
      tiempo: "18 min",
      ahorro: "25%",
      frecuencia: "Diaria",
    },
    {
      id: 2,
      nombre: "Centro → Aeropuerto",
      origen: "Plaza Central",
      destino: "Aeropuerto Internacional",
      distancia: "28.7 km",
      tiempo: "32 min",
      ahorro: "18%",
      frecuencia: "Semanal",
    },
    {
      id: 3,
      nombre: "Universidad → Centro",
      origen: "Campus Norte",
      destino: "Centro Comercial",
      distancia: "8.2 km",
      tiempo: "12 min",
      ahorro: "30%",
      frecuencia: "Ocasional",
    },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Rutas Sugeridas</h2>
        <p>Administra y optimiza tus rutas más frecuentes</p>
      </div>

      <div className="rutas-layout">
        <div className="rutas-main">
          <div className="section-header">
            <h3>Rutas guardadas</h3>
            <button className="btn primary">Nueva ruta</button>
          </div>

          <div className="rutas-grid">
            {rutasGuardadas.map((ruta) => (
              <div key={ruta.id} className="ruta-card">
                <div className="ruta-header">
                  <h4>{ruta.nombre}</h4>
                  <span
                    className={`frecuencia-badge ${ruta.frecuencia.toLowerCase()}`}
                  >
                    {ruta.frecuencia}
                  </span>
                </div>

                <div className="ruta-details">
                  <div className="ruta-points">
                    <div className="point">
                      <span className="point-icon start">📍</span>
                      <span>{ruta.origen}</span>
                    </div>
                    <div className="route-line"></div>
                    <div className="point">
                      <span className="point-icon end">🎯</span>
                      <span>{ruta.destino}</span>
                    </div>
                  </div>
                </div>

                <div className="ruta-stats">
                  <div className="stat">
                    <span className="stat-label">Distancia</span>
                    <span className="stat-value">{ruta.distancia}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Tiempo</span>
                    <span className="stat-value">{ruta.tiempo}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Ahorro</span>
                    <span className="stat-value savings">{ruta.ahorro}</span>
                  </div>
                </div>

                <div className="ruta-actions">
                  <button className="btn outline">Ver en mapa</button>
                  <button className="btn ghost">Optimizar</button>
                  <button className="btn ghost">Editar</button>
                </div>
              </div>
            ))}
          </div>

          <div className="section-separator">
            <h3>Análisis de rendimiento</h3>
          </div>

          <div className="performance-grid">
            <div className="performance-card">
              <h4>Ahorro total este mes</h4>
              <div className="performance-value">2.3 horas</div>
              <div className="performance-detail">
                Comparado con rutas convencionales
              </div>
            </div>
            <div className="performance-card">
              <h4>Combustible ahorrado</h4>
              <div className="performance-value">45.2 L</div>
              <div className="performance-detail">
                Estimado en base a optimizaciones
              </div>
            </div>
            <div className="performance-card">
              <h4>Rutas optimizadas</h4>
              <div className="performance-value">127</div>
              <div className="performance-detail">Total desde el inicio</div>
            </div>
          </div>
        </div>

        <aside className="rutas-sidebar">
          <div className="sidebar-section">
            <h4>Rutas populares</h4>
            <div className="popular-routes">
              <div className="popular-route">
                <span className="route-name">Centro → Zona Norte</span>
                <span className="route-users">2,847 usuarios</span>
              </div>
              <div className="popular-route">
                <span className="route-name">Aeropuerto → Centro</span>
                <span className="route-users">1,923 usuarios</span>
              </div>
              <div className="popular-route">
                <span className="route-name">Universidad → Zona Sur</span>
                <span className="route-users">1,456 usuarios</span>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h4>Consejos de optimización</h4>
            <div className="tips">
              <div className="tip">
                <span className="tip-icon">💡</span>
                <p>
                  Las rutas matutinas entre 7-9 AM suelen ser 20% más rápidas
                  por rutas alternas
                </p>
              </div>
              <div className="tip">
                <span className="tip-icon">⏰</span>
                <p>
                  Considera salir 15 minutos antes para evitar el tráfico pico
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
