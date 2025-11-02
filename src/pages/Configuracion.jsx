import "./Pages.css";

export default function Configuracion() {
  return (
    <div className="container">
      <div className="page-header">
        <h2>Configuración</h2>
        <p>Personaliza tu experiencia en el sistema</p>
      </div>

      <div className="config-sections">
        <section className="config-section">
          <h3>Preferencias de predicción</h3>
          <div className="config-group">
            <label>
              <input type="checkbox" defaultChecked />
              Incluir rutas de pago (autopistas)
            </label>
            <label>
              <input type="checkbox" defaultChecked />
              Considerar condiciones climáticas
            </label>
            <label>
              <input type="checkbox" />
              Priorizar rutas ecológicas
            </label>
          </div>
        </section>

        <section className="config-section">
          <h3>Notificaciones</h3>
          <div className="config-group">
            <label>
              <input type="checkbox" defaultChecked />
              Alertas de tráfico alto
            </label>
            <label>
              <input type="checkbox" />
              Recordatorios de rutas frecuentes
            </label>
            <label>
              <input type="checkbox" defaultChecked />
              Actualizaciones del sistema
            </label>
          </div>
        </section>

        <section className="config-section">
          <h3>Datos y privacidad</h3>
          <div className="config-group">
            <label>
              <input type="checkbox" defaultChecked />
              Compartir datos anónimos para mejorar predicciones
            </label>
            <label>
              <input type="checkbox" />
              Guardar historial de rutas
            </label>
          </div>
          <button className="btn outline">Exportar mis datos</button>
        </section>
      </div>
    </div>
  );
}
