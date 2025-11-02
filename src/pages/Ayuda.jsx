import "./Pages.css";

export default function Ayuda() {
  return (
    <div className="container">
      <div className="page-header">
        <h2>Centro de Ayuda</h2>
        <p>Encuentra respuestas y aprende a usar el sistema</p>
      </div>

      <div className="help-layout">
        <div className="help-main">
          <section className="faq-section">
            <h3>Preguntas frecuentes</h3>
            <div className="faq-list">
              <details className="faq-item">
                <summary>¿Cómo genero una predicción de tráfico?</summary>
                <p>
                  Ve a la sección Predicciones, ingresa tu origen y destino,
                  selecciona la hora de salida y presiona "Generar predicción".
                </p>
              </details>
              <details className="faq-item">
                <summary>¿Qué tan precisas son las predicciones?</summary>
                <p>
                  Nuestro sistema tiene una precisión promedio del 94% basada en
                  análisis de datos históricos y en tiempo real.
                </p>
              </details>
              <details className="faq-item">
                <summary>¿Puedo guardar mis rutas favoritas?</summary>
                <p>
                  Sí, en la sección Rutas puedes guardar y gestionar tus rutas
                  más frecuentes para acceso rápido.
                </p>
              </details>
            </div>
          </section>

          <section className="guides-section">
            <h3>Guías de uso</h3>
            <div className="guides-grid">
              <div className="guide-card">
                <h4>🚀 Primeros pasos</h4>
                <p>Aprende lo básico para comenzar a usar el sistema</p>
                <button className="btn outline">Ver guía</button>
              </div>
              <div className="guide-card">
                <h4>📊 Interpretando predicciones</h4>
                <p>Entiende los datos y métricas que proporciona la IA</p>
                <button className="btn outline">Ver guía</button>
              </div>
              <div className="guide-card">
                <h4>⚙️ Configuración avanzada</h4>
                <p>Personaliza el sistema según tus necesidades</p>
                <button className="btn outline">Ver guía</button>
              </div>
            </div>
          </section>
        </div>

        <aside className="help-sidebar">
          <div className="contact-section">
            <h4>¿Necesitas más ayuda?</h4>
            <p>Nuestro equipo está disponible para asistirte</p>
            <div className="contact-options">
              <button className="btn primary">Contactar soporte</button>
              <button className="btn outline">Chat en vivo</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
