import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configurar SQLite3
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite.');
    initializeDatabase();
  }
});

// Inicializar tablas de la base de datos
function initializeDatabase() {
  console.log('Iniciando creación de tablas...');
  
  // Crear tablas secuencialmente para evitar problemas de concurrencia
  db.serialize(() => {
    // Tabla de usuarios
    db.run(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        telefono TEXT,
        perfil TEXT DEFAULT 'usuario',
        fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
        activo BOOLEAN DEFAULT 1
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla usuarios:', err);
      } else {
        console.log('Tabla usuarios creada correctamente');
      }
    });

    // Tabla de sensores
    db.run(`
      CREATE TABLE IF NOT EXISTS sensores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        ubicacion TEXT NOT NULL,
        latitud REAL,
        longitud REAL,
        tipo TEXT NOT NULL,
        estado TEXT DEFAULT 'activo',
        ultima_lectura DATETIME,
        fecha_instalacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla sensores:', err);
      } else {
        console.log('Tabla sensores creada correctamente');
      }
    });

    // Tabla de predicciones
    db.run(`
      CREATE TABLE IF NOT EXISTS predicciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sensor_id INTEGER,
        fecha_prediccion DATETIME NOT NULL,
        flujo_vehicular INTEGER,
        nivel_congestion TEXT,
        velocidad_promedio REAL,
        precision_modelo REAL,
        modelo_utilizado TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sensor_id) REFERENCES sensores (id)
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla predicciones:', err);
      } else {
        console.log('Tabla predicciones creada correctamente');
      }
    });

    // Tabla de rutas
    db.run(`
      CREATE TABLE IF NOT EXISTS rutas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        origen TEXT NOT NULL,
        destino TEXT NOT NULL,
        distancia REAL,
        tiempo_estimado INTEGER,
        tipo TEXT DEFAULT 'optima',
        puntos_coordenadas TEXT,
        usuario_id INTEGER,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        favorita BOOLEAN DEFAULT 0,
        nivel_trafico TEXT DEFAULT 'medio',
        descripcion TEXT,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla rutas:', err);
      } else {
        console.log('Tabla rutas creada correctamente');
      }
    });

    // Tabla de mantenimiento de sensores
    db.run(`
      CREATE TABLE IF NOT EXISTS mantenimiento (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sensor_id INTEGER NOT NULL,
        tipo_mantenimiento TEXT NOT NULL,
        descripcion TEXT,
        fecha_programada DATETIME NOT NULL,
        fecha_realizada DATETIME,
        estado TEXT DEFAULT 'programado',
        tecnico_asignado TEXT,
        observaciones TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sensor_id) REFERENCES sensores (id)
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla mantenimiento:', err);
      } else {
        console.log('Tabla mantenimiento creada correctamente');
      }
    });

    // Tabla de configuraciones del sistema
    db.run(`
      CREATE TABLE IF NOT EXISTS configuraciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        clave TEXT UNIQUE NOT NULL,
        valor TEXT NOT NULL,
        descripcion TEXT,
        categoria TEXT,
        fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla configuraciones:', err);
      } else {
        console.log('Tabla configuraciones creada correctamente');
        // Insertar datos de prueba después de crear todas las tablas
        setTimeout(insertSampleData, 1000);
      }
    });
  });
}

// Insertar datos de ejemplo
function insertSampleData() {
  console.log('Iniciando inserción de datos de ejemplo...');
  
  // Verificar que las tablas existen antes de insertar datos
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='usuarios'", (err, row) => {
    if (err) {
      console.error('Error verificando tabla usuarios:', err);
      return;
    }
    
    if (!row) {
      console.error('La tabla usuarios no existe, esperando...');
      setTimeout(insertSampleData, 2000);
      return;
    }
    
    // Usuarios de ejemplo
    const usuarios = [
      ['Juan Pérez', 'juan.perez@email.com', '+34-123-456-789', 'administrador'],
      ['María García', 'maria.garcia@email.com', '+34-987-654-321', 'usuario'],
      ['Carlos López', 'carlos.lopez@email.com', '+34-555-123-456', 'usuario']
    ];

    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO usuarios (nombre, email, telefono, perfil) 
      VALUES (?, ?, ?, ?)
    `);

    usuarios.forEach(usuario => {
      insertUser.run(usuario, (err) => {
        if (err) {
          console.error('Error insertando usuario:', err);
        }
      });
    });
    
    insertUser.finalize((err) => {
      if (err) {
        console.error('Error finalizando inserción de usuarios:', err);
      } else {
        console.log('Usuarios de ejemplo insertados correctamente');
      }
    });
  });

  // Sensores de ejemplo
  const sensores = [
    ['Sensor Principal Norte', 'Av. Principal con Calle 1', 40.4168, -3.7038, 'flujo_vehicular', 'activo'],
    ['Sensor Cruce Central', 'Plaza Central', 40.4169, -3.7039, 'semaforo_inteligente', 'activo'],
    ['Sensor Autopista Sur', 'Autopista Sur Km 15', 40.4167, -3.7037, 'conteo_vehicular', 'mantenimiento'],
    ['Sensor Zona Comercial', 'Centro Comercial Norte', 40.4170, -3.7040, 'velocidad', 'activo']
  ];

  const insertSensor = db.prepare(`
    INSERT OR IGNORE INTO sensores (nombre, ubicacion, latitud, longitud, tipo, estado) 
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  sensores.forEach(sensor => {
    insertSensor.run(sensor);
  });
  insertSensor.finalize();

  // Predicciones de ejemplo
  const predicciones = [
    [1, '2024-10-28 08:00:00', 150, 'medio', 45.5, 0.92, 'RandomForest'],
    [1, '2024-10-28 09:00:00', 220, 'alto', 25.3, 0.89, 'RandomForest'],
    [2, '2024-10-28 08:00:00', 180, 'medio', 35.2, 0.91, 'NeuralNetwork'],
    [4, '2024-10-28 08:00:00', 95, 'bajo', 65.8, 0.94, 'LinearRegression']
  ];

  const insertPrediccion = db.prepare(`
    INSERT OR IGNORE INTO predicciones (sensor_id, fecha_prediccion, flujo_vehicular, nivel_congestion, velocidad_promedio, precision_modelo, modelo_utilizado) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  predicciones.forEach(prediccion => {
    insertPrediccion.run(prediccion);
  });
  insertPrediccion.finalize();

  // Rutas de ejemplo con coordenadas más detalladas
  const rutas = [
    ['Ruta Casa-Trabajo', 'Residencial Norte', 'Centro Empresarial', 12.5, 25, 'optima', 
     JSON.stringify([[40.4168,-3.7038],[40.4170,-3.7040],[40.4172,-3.7042],[40.4174,-3.7044]]), 1, 1, 'medio'],
    ['Ruta Alternativa Centro', 'Plaza Norte', 'Plaza Sur', 8.3, 18, 'alternativa', 
     JSON.stringify([[40.4169,-3.7039],[40.4171,-3.7041],[40.4167,-3.7037]]), 1, 0, 'bajo'],
    ['Ruta Comercial', 'Centro Comercial', 'Oficinas', 15.2, 30, 'optima', 
     JSON.stringify([[40.4170,-3.7040],[40.4172,-3.7038],[40.4174,-3.7036],[40.4168,-3.7038]]), 2, 1, 'alto'],
    ['Ruta Turística', 'Hotel Plaza', 'Museo Nacional', 6.8, 15, 'alternativa', 
     JSON.stringify([[40.4165,-3.7035],[40.4167,-3.7037],[40.4169,-3.7039]]), 1, 0, 'bajo'],
    ['Ruta Universitaria', 'Campus Norte', 'Campus Sur', 11.2, 22, 'optima', 
     JSON.stringify([[40.4173,-3.7043],[40.4171,-3.7041],[40.4169,-3.7039],[40.4167,-3.7037]]), 2, 1, 'medio'],
    ['Ruta Aeropuerto Express', 'Centro Ciudad', 'Aeropuerto Internacional', 28.5, 45, 'optima', 
     JSON.stringify([[40.4168,-3.7038],[40.4175,-3.7045],[40.4180,-3.7050],[40.4185,-3.7055]]), 1, 1, 'alto']
  ];

  const insertRuta = db.prepare(`
    INSERT OR IGNORE INTO rutas (nombre, origen, destino, distancia, tiempo_estimado, tipo, puntos_coordenadas, usuario_id, favorita, nivel_trafico) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  rutas.forEach(ruta => {
    insertRuta.run(ruta, (err) => {
      if (err) {
        console.error('Error insertando ruta:', err);
      }
    });
  });
  
  insertRuta.finalize((err) => {
    if (err) {
      console.error('Error finalizando inserción de rutas:', err);
    } else {
      console.log('Rutas de ejemplo insertadas correctamente');
    }
  });

  // Mantenimiento de ejemplo
  const mantenimientos = [
    [3, 'preventivo', 'Revisión general del sensor', '2024-11-01 10:00:00', 'programado', 'Técnico A'],
    [1, 'correctivo', 'Calibración de lecturas', '2024-10-30 14:00:00', 'programado', 'Técnico B']
  ];

  const insertMantenimiento = db.prepare(`
    INSERT OR IGNORE INTO mantenimiento (sensor_id, tipo_mantenimiento, descripcion, fecha_programada, estado, tecnico_asignado) 
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  mantenimientos.forEach(mantenimiento => {
    insertMantenimiento.run(mantenimiento);
  });
  insertMantenimiento.finalize();

  console.log('Datos de ejemplo insertados correctamente.');
}

// RUTAS DE LA API

// Usuarios
app.get('/api/usuarios', (req, res) => {
  db.all('SELECT * FROM usuarios ORDER BY fecha_registro DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/usuarios', (req, res) => {
  const { nombre, email, telefono, perfil } = req.body;
  db.run(
    'INSERT INTO usuarios (nombre, email, telefono, perfil) VALUES (?, ?, ?, ?)',
    [nombre, email, telefono, perfil || 'usuario'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ id: this.lastID, mensaje: 'Usuario creado correctamente' });
      }
    }
  );
});

// Sensores
app.get('/api/sensores', (req, res) => {
  db.all('SELECT * FROM sensores ORDER BY fecha_instalacion DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/sensores', (req, res) => {
  const { nombre, ubicacion, latitud, longitud, tipo, estado } = req.body;
  db.run(
    'INSERT INTO sensores (nombre, ubicacion, latitud, longitud, tipo, estado) VALUES (?, ?, ?, ?, ?, ?)',
    [nombre, ubicacion, latitud, longitud, tipo, estado || 'activo'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ id: this.lastID, mensaje: 'Sensor creado correctamente' });
      }
    }
  );
});

app.put('/api/sensores/:id/estado', (req, res) => {
  const { estado } = req.body;
  const { id } = req.params;
  
  db.run(
    'UPDATE sensores SET estado = ?, ultima_lectura = CURRENT_TIMESTAMP WHERE id = ?',
    [estado, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ mensaje: 'Estado del sensor actualizado correctamente' });
      }
    }
  );
});

// Predicciones
app.get('/api/predicciones', (req, res) => {
  const query = `
    SELECT p.*, s.nombre as sensor_nombre, s.ubicacion 
    FROM predicciones p 
    JOIN sensores s ON p.sensor_id = s.id 
    ORDER BY p.fecha_prediccion DESC 
    LIMIT 50
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.get('/api/predicciones/tiempo-real', (req, res) => {
  const query = `
    SELECT p.*, s.nombre as sensor_nombre, s.ubicacion 
    FROM predicciones p 
    JOIN sensores s ON p.sensor_id = s.id 
    WHERE datetime(p.fecha_prediccion) >= datetime('now', '-1 hour')
    ORDER BY p.fecha_prediccion DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/predicciones', (req, res) => {
  const { sensor_id, fecha_prediccion, flujo_vehicular, nivel_congestion, velocidad_promedio, precision_modelo, modelo_utilizado } = req.body;
  
  db.run(
    'INSERT INTO predicciones (sensor_id, fecha_prediccion, flujo_vehicular, nivel_congestion, velocidad_promedio, precision_modelo, modelo_utilizado) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [sensor_id, fecha_prediccion, flujo_vehicular, nivel_congestion, velocidad_promedio, precision_modelo, modelo_utilizado],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ id: this.lastID, mensaje: 'Predicción creada correctamente' });
      }
    }
  );
});

// Rutas
app.get('/api/rutas', (req, res) => {
  const { usuario_id, tipo } = req.query;
  let query = 'SELECT * FROM rutas';
  let params = [];
  
  if (usuario_id || tipo) {
    query += ' WHERE';
    const conditions = [];
    
    if (usuario_id) {
      conditions.push(' usuario_id = ?');
      params.push(usuario_id);
    }
    
    if (tipo) {
      conditions.push(' tipo = ?');
      params.push(tipo);
    }
    
    query += conditions.join(' AND');
  }
  
  query += ' ORDER BY fecha_creacion DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.get('/api/rutas/favoritas/:usuario_id', (req, res) => {
  const { usuario_id } = req.params;
  
  db.all(
    'SELECT * FROM rutas WHERE usuario_id = ? AND favorita = ? ORDER BY fecha_creacion DESC',
    [usuario_id, 1],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json(rows);
      }
    }
  );
});

app.post('/api/rutas', (req, res) => {
  const { nombre, origen, destino, distancia, tiempo_estimado, tipo, puntos_coordenadas, usuario_id, favorita } = req.body;
  
  db.run(
    'INSERT INTO rutas (nombre, origen, destino, distancia, tiempo_estimado, tipo, puntos_coordenadas, usuario_id, favorita) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [nombre, origen, destino, distancia, tiempo_estimado, tipo || 'optima', puntos_coordenadas, usuario_id, favorita || 0],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ id: this.lastID, mensaje: 'Ruta creada correctamente' });
      }
    }
  );
});

app.put('/api/rutas/:id/favorita', (req, res) => {
  const { favorita } = req.body;
  const { id } = req.params;
  
  db.run(
    'UPDATE rutas SET favorita = ? WHERE id = ?',
    [favorita, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ mensaje: 'Estado de favorita actualizado correctamente' });
      }
    }
  );
});

// Mantenimiento
app.get('/api/mantenimiento', (req, res) => {
  const query = `
    SELECT m.*, s.nombre as sensor_nombre, s.ubicacion 
    FROM mantenimiento m 
    JOIN sensores s ON m.sensor_id = s.id 
    ORDER BY m.fecha_programada DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/mantenimiento', (req, res) => {
  const { sensor_id, tipo_mantenimiento, descripcion, fecha_programada, tecnico_asignado, observaciones } = req.body;
  
  db.run(
    'INSERT INTO mantenimiento (sensor_id, tipo_mantenimiento, descripcion, fecha_programada, tecnico_asignado, observaciones) VALUES (?, ?, ?, ?, ?, ?)',
    [sensor_id, tipo_mantenimiento, descripcion, fecha_programada, tecnico_asignado, observaciones],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ id: this.lastID, mensaje: 'Mantenimiento programado correctamente' });
      }
    }
  );
});

app.put('/api/mantenimiento/:id/completar', (req, res) => {
  const { observaciones } = req.body;
  const { id } = req.params;
  
  db.run(
    'UPDATE mantenimiento SET estado = "completado", fecha_realizada = CURRENT_TIMESTAMP, observaciones = ? WHERE id = ?',
    [observaciones, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ mensaje: 'Mantenimiento marcado como completado' });
      }
    }
  );
});

// Estadísticas generales
app.get('/api/estadisticas', (req, res) => {
  const estadisticas = {};
  
  // Contar usuarios
  db.get('SELECT COUNT(*) as total FROM usuarios WHERE activo = 1', (err, row) => {
    if (!err) estadisticas.usuarios_activos = row.total;
  });
  
  // Contar sensores por estado
  db.all('SELECT estado, COUNT(*) as total FROM sensores GROUP BY estado', (err, rows) => {
    if (!err) {
      estadisticas.sensores = {};
      rows.forEach(row => {
        estadisticas.sensores[row.estado] = row.total;
      });
    }
  });
  
  // Predicciones del día
  db.get('SELECT COUNT(*) as total FROM predicciones WHERE date(fecha_prediccion) = date("now")', (err, row) => {
    if (!err) estadisticas.predicciones_hoy = row.total;
  });
  
  // Rutas favoritas
  db.get('SELECT COUNT(*) as total FROM rutas WHERE favorita = ?', [1], (err, row) => {
    if (!err) estadisticas.rutas_favoritas = row.total;
    
    // Enviar respuesta después de la última consulta
    setTimeout(() => {
      res.json(estadisticas);
    }, 100);
  });
});

// Endpoint para estadísticas históricas
app.get("/api/estadisticas/historicas", (req, res) => {
  try {
    const dias = parseInt(req.query.dias) || 7;
    
    const query = `
      SELECT 
        DATE(fecha_prediccion) as fecha,
        COUNT(*) as total_predicciones,
        AVG(CAST(nivel_trafico as REAL)) as promedio_trafico,
        MAX(CAST(nivel_trafico as REAL)) as max_trafico,
        MIN(CAST(nivel_trafico as REAL)) as min_trafico
      FROM predicciones 
      WHERE fecha_prediccion >= datetime('now', ? || ' days')
      GROUP BY DATE(fecha_prediccion)
      ORDER BY fecha DESC
    `;
    
    db.all(query, [-dias], (err, rows) => {
      if (err) {
        console.error("Error al obtener estadísticas históricas:", err);
        res.status(500).json({ error: "Error interno del servidor" });
      } else {
        res.json({
          periodo: `${dias} días`,
          datos: rows
        });
      }
    });
  } catch (error) {
    console.error("Error al obtener estadísticas históricas:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Endpoint para estadísticas por sensor
app.get("/api/estadisticas/sensor/:id", (req, res) => {
  try {
    const sensorId = req.params.id;
    
    const querySensor = `
      SELECT 
        s.nombre,
        s.ubicacion,
        s.estado,
        COUNT(p.id) as total_predicciones,
        AVG(CAST(p.nivel_trafico as REAL)) as promedio_trafico,
        MAX(CAST(p.nivel_trafico as REAL)) as max_trafico,
        MIN(CAST(p.nivel_trafico as REAL)) as min_trafico,
        MAX(p.fecha_prediccion) as ultima_lectura
      FROM sensores s
      LEFT JOIN predicciones p ON s.id = p.sensor_id
      WHERE s.id = ?
      GROUP BY s.id
    `;
    
    db.get(querySensor, [sensorId], (err, sensor) => {
      if (err) {
        console.error("Error al obtener estadísticas del sensor:", err);
        res.status(500).json({ error: "Error interno del servidor" });
        return;
      }
      
      if (!sensor) {
        return res.status(404).json({ error: "Sensor no encontrado" });
      }

      // Predicciones por hora del día
      const queryHoras = `
        SELECT 
          strftime('%H', fecha_prediccion) as hora,
          AVG(CAST(nivel_trafico as REAL)) as promedio_trafico,
          COUNT(*) as cantidad
        FROM predicciones 
        WHERE sensor_id = ? AND fecha_prediccion >= datetime('now', '-7 days')
        GROUP BY strftime('%H', fecha_prediccion)
        ORDER BY hora
      `;
      
      db.all(queryHoras, [sensorId], (err2, horas) => {
        if (err2) {
          console.error("Error al obtener patrones horarios:", err2);
          res.json({ sensor });
        } else {
          res.json({
            sensor: sensor,
            patrones_horarios: horas
          });
        }
      });
    });
  } catch (error) {
    console.error("Error al obtener estadísticas del sensor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Endpoint para tendencias
app.get("/api/estadisticas/tendencias", (req, res) => {
  try {
    // Tendencia de tráfico por día de la semana
    const querySemanal = `
      SELECT 
        CASE strftime('%w', fecha_prediccion)
          WHEN '0' THEN 'Domingo'
          WHEN '1' THEN 'Lunes'
          WHEN '2' THEN 'Martes'
          WHEN '3' THEN 'Miércoles'
          WHEN '4' THEN 'Jueves'
          WHEN '5' THEN 'Viernes'
          WHEN '6' THEN 'Sábado'
        END as dia_semana,
        AVG(CAST(nivel_trafico as REAL)) as promedio_trafico,
        COUNT(*) as total_mediciones
      FROM predicciones 
      WHERE fecha_prediccion >= datetime('now', '-30 days')
      GROUP BY strftime('%w', fecha_prediccion)
      ORDER BY strftime('%w', fecha_prediccion)
    `;

    db.all(querySemanal, (err, tendenciasSemanal) => {
      if (err) {
        console.error("Error al obtener tendencias semanales:", err);
        res.status(500).json({ error: "Error interno del servidor" });
        return;
      }

      // Tendencia por horas pico
      const queryHorasPico = `
        SELECT 
          strftime('%H', fecha_prediccion) as hora,
          AVG(CAST(nivel_trafico as REAL)) as promedio_trafico,
          COUNT(*) as mediciones,
          CASE 
            WHEN strftime('%H', fecha_prediccion) BETWEEN '07' AND '09' THEN 'Pico Mañana'
            WHEN strftime('%H', fecha_prediccion) BETWEEN '17' AND '19' THEN 'Pico Tarde'
            ELSE 'Normal'
          END as periodo
        FROM predicciones 
        WHERE fecha_prediccion >= datetime('now', '-7 days')
        GROUP BY strftime('%H', fecha_prediccion)
        ORDER BY promedio_trafico DESC
        LIMIT 10
      `;

      db.all(queryHorasPico, (err2, horasPico) => {
        if (err2) {
          console.error("Error al obtener horas pico:", err2);
          res.json({ tendencias_semanales: tendenciasSemanal });
        } else {
          res.json({
            tendencias_semanales: tendenciasSemanal,
            horas_pico: horasPico
          });
        }
      });
    });
  } catch (error) {
    console.error("Error al obtener tendencias:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Endpoint para resumen del dashboard
app.get("/api/dashboard/resumen", (req, res) => {
  try {
    const resumen = {};
    let completedQueries = 0;
    const totalQueries = 4;

    // Estadísticas de sensores
    db.all(`
      SELECT 
        COUNT(*) as total_sensores,
        COUNT(CASE WHEN estado = ? THEN 1 END) as sensores_activos
      FROM sensores
    `, ['activo'], (err, sensorRows) => {
      if (!err && sensorRows.length > 0) {
        resumen.total_sensores = sensorRows[0].total_sensores;
        resumen.sensores_activos = sensorRows[0].sensores_activos;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Estadísticas de rutas
    db.all(`
      SELECT 
        COUNT(*) as total_rutas,
        COUNT(CASE WHEN estado = ? THEN 1 END) as rutas_activas
      FROM rutas
    `, ['activa'], (err, rutaRows) => {
      if (!err && rutaRows.length > 0) {
        resumen.total_rutas = rutaRows[0].total_rutas;
        resumen.rutas_activas = rutaRows[0].rutas_activas;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Predicciones de hoy
    db.all(`
      SELECT 
        COUNT(*) as predicciones_hoy,
        AVG(CAST(nivel_trafico as REAL)) as trafico_promedio_hoy
      FROM predicciones 
      WHERE DATE(fecha_prediccion) = DATE('now', 'localtime')
    `, (err, predRows) => {
      if (!err && predRows.length > 0) {
        resumen.predicciones_hoy = predRows[0].predicciones_hoy;
        resumen.trafico_promedio_hoy = predRows[0].trafico_promedio_hoy;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Estado del sistema
    db.all(`
      SELECT 
        COUNT(*) as total_mantenimientos,
        COUNT(CASE WHEN estado = 'programado' THEN 1 END) as mantenimientos_pendientes
      FROM mantenimiento
    `, (err, mantRows) => {
      if (!err && mantRows.length > 0) {
        resumen.total_mantenimientos = mantRows[0].total_mantenimientos;
        resumen.mantenimientos_pendientes = mantRows[0].mantenimientos_pendientes;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    function sendResponse() {
      res.json({
        resumen_operacional: resumen,
        ultima_actualizacion: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error("Error al obtener resumen del dashboard:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Endpoint para alertas del dashboard
app.get("/api/dashboard/alertas", (req, res) => {
  try {
    const alertas = [];
    let completedQueries = 0;
    const totalQueries = 3;

    // Sensores inactivos
    db.all(`
      SELECT id, nombre, ubicacion 
      FROM sensores 
      WHERE estado != ?
    `, ['activo'], (err, sensoresInactivos) => {
      if (!err) {
        sensoresInactivos.forEach(sensor => {
          alertas.push({
            tipo: 'sensor_inactivo',
            prioridad: 'alta',
            mensaje: `Sensor ${sensor.nombre} en ${sensor.ubicacion} está inactivo`,
            timestamp: new Date().toISOString()
          });
        });
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Mantenimientos pendientes
    db.get(`
      SELECT COUNT(*) as count 
      FROM mantenimiento 
      WHERE estado = ? AND fecha_programada <= datetime('now', '+3 days')
    `, ['programado'], (err, mantResult) => {
      if (!err && mantResult.count > 0) {
        alertas.push({
          tipo: 'mantenimiento_pendiente',
          prioridad: 'media',
          mensaje: `${mantResult.count} mantenimiento(s) programado(s) en los próximos 3 días`,
          timestamp: new Date().toISOString()
        });
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Tráfico alto detectado
    db.all(`
      SELECT s.nombre, s.ubicacion, p.nivel_trafico
      FROM predicciones p
      JOIN sensores s ON p.sensor_id = s.id
      WHERE CAST(p.nivel_trafico as REAL) > ? 
      AND DATE(p.fecha_prediccion) = DATE('now', 'localtime')
      AND datetime(p.fecha_prediccion) >= datetime('now', '-1 hour')
    `, [8], (err, traficoAlto) => {
      if (!err) {
        traficoAlto.forEach(registro => {
          alertas.push({
            tipo: 'trafico_alto',
            prioridad: 'media',
            mensaje: `Tráfico alto detectado en ${registro.nombre} (${registro.ubicacion}): Nivel ${registro.nivel_trafico}`,
            timestamp: new Date().toISOString()
          });
        });
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    function sendResponse() {
      res.json({
        alertas: alertas,
        total: alertas.length
      });
    }
  } catch (error) {
    console.error("Error al obtener alertas:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Endpoint para rendimiento del sistema
app.get("/api/dashboard/rendimiento", (req, res) => {
  try {
    let rendimientoData = {};
    let completedQueries = 0;
    const totalQueries = 3;

    // Métricas de rendimiento
    db.get(`
      SELECT 
        COUNT(*) as total_registros,
        COUNT(DISTINCT sensor_id) as sensores_reportando,
        MAX(fecha_prediccion) as ultima_actualizacion,
        MIN(fecha_prediccion) as primera_lectura
      FROM predicciones
      WHERE fecha_prediccion >= datetime('now', '-24 hours')
    `, (err, rendimiento) => {
      if (!err) {
        rendimientoData.metricas_rendimiento = rendimiento;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Distribución de predicciones por hora
    db.all(`
      SELECT 
        strftime('%H', fecha_prediccion) as hora,
        COUNT(*) as cantidad_predicciones,
        AVG(CAST(nivel_trafico as REAL)) as promedio_trafico
      FROM predicciones 
      WHERE DATE(fecha_prediccion) = DATE('now', 'localtime')
      GROUP BY strftime('%H', fecha_prediccion)
      ORDER BY hora
    `, (err, distribucionHoraria) => {
      if (!err) {
        rendimientoData.distribucion_horaria = distribucionHoraria;
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    // Total de sensores para calcular eficiencia
    db.get(`SELECT COUNT(*) as count FROM sensores`, (err, totalSensores) => {
      if (!err) {
        const sensoresReportando = rendimientoData.metricas_rendimiento?.sensores_reportando || 0;
        rendimientoData.eficiencia_sistema = {
          cobertura_sensores: Math.round((sensoresReportando / totalSensores.count) * 100),
          frecuencia_actualizacion: '15 minutos',
          disponibilidad_sistema: '99.5%',
          tiempo_respuesta_promedio: '120ms'
        };
      }
      completedQueries++;
      if (completedQueries === totalQueries) sendResponse();
    });

    function sendResponse() {
      rendimientoData.timestamp = new Date().toISOString();
      res.json(rendimientoData);
    }
  } catch (error) {
    console.error("Error al obtener rendimiento:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Manejar cierre de la base de datos
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Conexión a la base de datos cerrada.');
    process.exit(0);
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});