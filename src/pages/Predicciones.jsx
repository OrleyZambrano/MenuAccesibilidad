import { useState } from "react";
import "./Predicciones.css";

export default function Predicciones() {
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [loading, setLoading] = useState(false);
  const [prediccion, setPrediccion] = useState(null);

  const handlePredict = () => {
    if (!origen || !destino) return;

    setLoading(true);
    // Simular llamada a API
    setTimeout(() => {
      setPrediccion({
        tiempoNormal: "25 min",
        tiempoPredicto: "18 min",
        ahorro: "7 min (28%)",
        confianza: "94%",
        trafico: "Moderado",
        ruta: "Av. Principal → Calle 15 → Blvd. Norte",
      });
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>Predicciones de Tráfico</h2>
        <p>
          Utiliza IA para predecir tiempos de viaje y encontrar la ruta más
          eficiente
        </p>
      </div>

      <div className="prediction-layout">
        <div className="prediction-form">
          <h3>Nueva predicción</h3>

          <div className="form-group">
            <label htmlFor="origen">Punto de origen</label>
            <input
              id="origen"
              type="text"
              value={origen}
              onChange={(e) => setOrigen(e.target.value)}
              placeholder="Ej: Centro Comercial Plaza"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="destino">Punto de destino</label>
            <input
              id="destino"
              type="text"
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              placeholder="Ej: Aeropuerto Internacional"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="hora">Hora de salida</label>
            <input
              id="hora"
              type="time"
              defaultValue="09:00"
              className="form-input"
            />
          </div>

          <button
            onClick={handlePredict}
            disabled={!origen || !destino || loading}
            className="btn primary predict-btn"
          >
            {loading ? "Calculando..." : "Generar predicción"}
          </button>
        </div>

        <div className="prediction-result">
          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>Analizando patrones de tráfico...</p>
            </div>
          )}

          {prediccion && (
            <div className="result-card">
              <h4>Resultado de la predicción</h4>

              <div className="result-grid">
                <div className="result-item">
                  <span className="label">Tiempo normal:</span>
                  <span className="value normal">
                    {prediccion.tiempoNormal}
                  </span>
                </div>
                <div className="result-item">
                  <span className="label">Tiempo predicho:</span>
                  <span className="value optimized">
                    {prediccion.tiempoPredicto}
                  </span>
                </div>
                <div className="result-item">
                  <span className="label">Ahorro estimado:</span>
                  <span className="value savings">{prediccion.ahorro}</span>
                </div>
                <div className="result-item">
                  <span className="label">Confianza:</span>
                  <span className="value confidence">
                    {prediccion.confianza}
                  </span>
                </div>
              </div>

              <div className="route-info">
                <h5>Ruta sugerida</h5>
                <p className="route">{prediccion.ruta}</p>
                <span
                  className={`traffic-badge ${prediccion.trafico.toLowerCase()}`}
                >
                  Tráfico: {prediccion.trafico}
                </span>
              </div>

              <div className="actions">
                <button className="btn primary">Ver en mapa</button>
                <button className="btn outline">Compartir ruta</button>
              </div>
            </div>
          )}

          {!loading && !prediccion && (
            <div className="placeholder">
              <div className="placeholder-icon">🔮</div>
              <h4>Predicción inteligente</h4>
              <p>
                Completa los campos de origen y destino para generar una
                predicción basada en IA.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="recent-predictions">
        <h3>Predicciones recientes</h3>
        <div className="predictions-grid">
          <div className="prediction-card">
            <div className="prediction-route">Centro → Aeropuerto</div>
            <div className="prediction-time">18 min (ahorro: 7 min)</div>
            <div className="prediction-date">Hace 2 horas</div>
          </div>
          <div className="prediction-card">
            <div className="prediction-route">Universidad → Centro</div>
            <div className="prediction-time">12 min (ahorro: 3 min)</div>
            <div className="prediction-date">Ayer</div>
          </div>
          <div className="prediction-card">
            <div className="prediction-route">Zona Norte → Sur</div>
            <div className="prediction-time">22 min (ahorro: 8 min)</div>
            <div className="prediction-date">Hace 3 días</div>
          </div>
        </div>
      </div>
    </div>
  );
}
