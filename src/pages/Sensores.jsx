import "./Pages.css";

export default function Sensores() {
  const sensores = [
    {
      id: 1,
      ubicacion: "Av. Principal km 15",
      estado: "activo",
      flujo: "Alto",
      vehiculos: 1247,
    },
    {
      id: 2,
      ubicacion: "Cruce Zona Norte",
      estado: "activo",
      flujo: "Medio",
      vehiculos: 856,
    },
    {
      id: 3,
      ubicacion: "Entrada Centro",
      estado: "mantenimiento",
      flujo: "Bajo",
      vehiculos: 423,
    },
    {
      id: 4,
      ubicacion: "Salida Aeropuerto",
      estado: "activo",
      flujo: "Alto",
      vehiculos: 1892,
    },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Red de Sensores</h2>
        <p>Monitoreo en tiempo real del tráfico vehicular</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-number">342</div>
          <div className="stat-label">Sensores activos</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">18,547</div>
          <div className="stat-label">Vehículos detectados hoy</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">98.7%</div>
          <div className="stat-label">Disponibilidad del sistema</div>
        </div>
      </div>

      <div className="sensores-grid">
        {sensores.map((sensor) => (
          <div key={sensor.id} className="sensor-card">
            <div className="sensor-header">
              <h4>{sensor.ubicacion}</h4>
              <span className={`estado-badge ${sensor.estado}`}>
                {sensor.estado === "activo" ? "🟢" : "🟡"} {sensor.estado}
              </span>
            </div>
            <div className="sensor-data">
              <div className="data-item">
                <span>Flujo actual:</span>
                <span className={`flujo ${sensor.flujo.toLowerCase()}`}>
                  {sensor.flujo}
                </span>
              </div>
              <div className="data-item">
                <span>Vehículos hoy:</span>
                <span>{sensor.vehiculos.toLocaleString()}</span>
              </div>
            </div>
            <button className="btn outline">Ver detalles</button>
          </div>
        ))}
      </div>
    </div>
  );
}
