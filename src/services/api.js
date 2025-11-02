import axios from "axios";
import { useState } from "react";

const API_BASE_URL = "http://localhost:3001/api";

// Configurar axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Error en la API:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Servicios para Usuarios
export const usuariosService = {
  obtenerTodos: () => api.get("/usuarios"),
  crear: (usuario) => api.post("/usuarios", usuario),
  obtenerPorId: (id) => api.get(`/usuarios/${id}`),
};

// Servicios para Sensores
export const sensoresService = {
  obtenerTodos: () => api.get("/sensores"),
  crear: (sensor) => api.post("/sensores", sensor),
  actualizarEstado: (id, estado) =>
    api.put(`/sensores/${id}/estado`, { estado }),
  obtenerPorEstado: (estado) => api.get(`/sensores?estado=${estado}`),
};

// Servicios para Predicciones
export const prediccionesService = {
  obtenerTodas: () => api.get("/predicciones"),
  obtenerTiempoReal: () => api.get("/predicciones/tiempo-real"),
  crear: (prediccion) => api.post("/predicciones", prediccion),
  obtenerPorSensor: (sensorId) =>
    api.get(`/predicciones?sensor_id=${sensorId}`),
};

// Servicios para Rutas
export const rutasService = {
  obtenerTodas: (filtros = {}) => {
    const params = new URLSearchParams(filtros);
    return api.get(`/rutas?${params}`);
  },
  obtenerFavoritas: (usuarioId) => api.get(`/rutas/favoritas/${usuarioId}`),
  crear: (ruta) => api.post("/rutas", ruta),
  marcarFavorita: (id, favorita) =>
    api.put(`/rutas/${id}/favorita`, { favorita }),
  obtenerOptimas: () => api.get("/rutas?tipo=optima"),
  obtenerAlternativas: () => api.get("/rutas?tipo=alternativa"),
};

// Servicios para Mantenimiento
export const mantenimientoService = {
  obtenerTodos: () => api.get("/mantenimiento"),
  crear: (mantenimiento) => api.post("/mantenimiento", mantenimiento),
  completar: (id, observaciones) =>
    api.put(`/mantenimiento/${id}/completar`, { observaciones }),
  obtenerPendientes: () => api.get("/mantenimiento?estado=programado"),
};

// Servicios para Estadísticas
export const estadisticasService = {
  obtenerGenerales: () => api.get("/estadisticas"),
  obtenerHistoricas: (dias = 7) => api.get(`/estadisticas/historicas?dias=${dias}`),
  obtenerPorSensor: (sensorId) => api.get(`/estadisticas/sensor/${sensorId}`),
  obtenerTendencias: () => api.get("/estadisticas/tendencias"),
};

// Servicios para Dashboard
export const dashboardService = {
  obtenerResumen: () => api.get("/dashboard/resumen"),
  obtenerAlertas: () => api.get("/dashboard/alertas"),
  obtenerRendimiento: () => api.get("/dashboard/rendimiento"),
};

// Hook personalizado para manejo de estado de carga
export const useApiCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeApiCall = async (apiFunction, ...args) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFunction(...args);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { executeApiCall, loading, error };
};

export default api;
