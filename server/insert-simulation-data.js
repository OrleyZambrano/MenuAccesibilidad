import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.sqlite');

console.log('Insertando datos de simulación realistas...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
    process.exit(1);
  } else {
    console.log('Conectado a la base de datos SQLite.');
    insertSimulationData();
  }
});

function insertSimulationData() {
  db.serialize(() => {
    // Limpiar datos existentes
    console.log('Limpiando datos existentes...');
    
    db.run('DELETE FROM mantenimiento');
    db.run('DELETE FROM predicciones');
    db.run('DELETE FROM rutas');
    db.run('DELETE FROM sensores');
    db.run('DELETE FROM usuarios');

    // Insertar usuarios realistas
    console.log('Insertando usuarios...');
    const usuarios = [
      ['Ana García Martinez', 'ana.garcia@madrid.es', '+34-611-234-567', 'administrador'],
      ['Carlos Rodríguez López', 'carlos.rodriguez@transporte.es', '+34-622-345-678', 'operador'],
      ['María Fernández Silva', 'maria.fernandez@ciudad.es', '+34-633-456-789', 'usuario'],
      ['José Luis Martín', 'jose.martin@empresa.com', '+34-644-567-890', 'usuario'],
      ['Laura Sánchez Ruiz', 'laura.sanchez@consultor.es', '+34-655-678-901', 'analista'],
      ['David González Pérez', 'david.gonzalez@tech.es', '+34-666-789-012', 'usuario'],
      ['Carmen Jiménez Torres', 'carmen.jimenez@gov.es', '+34-677-890-123', 'administrador'],
      ['Roberto Morales Castro', 'roberto.morales@logistica.es', '+34-688-901-234', 'operador']
    ];

    const insertUser = db.prepare(`
      INSERT INTO usuarios (nombre, email, telefono, perfil) 
      VALUES (?, ?, ?, ?)
    `);

    usuarios.forEach(usuario => {
      insertUser.run(usuario);
    });
    insertUser.finalize();

    // Insertar sensores en ubicaciones reales de Madrid
    console.log('Insertando sensores en ubicaciones de Madrid...');
    const sensores = [
      ['Sensor Gran Vía - Callao', 'Gran Vía con Calle del Carmen', 40.4205, -3.7050, 'flujo_vehicular', 'activo', '2024-10-28 12:30:00'],
      ['Sensor Puerta del Sol', 'Plaza Puerta del Sol', 40.4168, -3.7038, 'conteo_vehicular', 'activo', '2024-10-28 12:25:00'],
      ['Sensor Cibeles', 'Plaza de Cibeles', 40.4197, -3.6930, 'semaforo_inteligente', 'activo', '2024-10-28 12:28:00'],
      ['Sensor Atocha', 'Estación de Atocha', 40.4067, -3.6915, 'flujo_vehicular', 'activo', '2024-10-28 12:20:00'],
      ['Sensor M-30 Norte', 'M-30 Nudo Norte', 40.4720, -3.6783, 'velocidad', 'activo', '2024-10-28 12:15:00'],
      ['Sensor Cuatro Caminos', 'Glorieta Cuatro Caminos', 40.4465, -3.7038, 'conteo_vehicular', 'mantenimiento', '2024-10-27 18:45:00'],
      ['Sensor Plaza España', 'Plaza de España', 40.4240, -3.7127, 'flujo_vehicular', 'activo', '2024-10-28 12:32:00'],
      ['Sensor Retiro', 'Parque del Retiro - Entrada', 40.4152, -3.6844, 'semaforo_inteligente', 'activo', '2024-10-28 12:18:00'],
      ['Sensor Castellana Norte', 'Paseo de la Castellana, 150', 40.4521, -3.6874, 'velocidad', 'activo', '2024-10-28 12:22:00'],
      ['Sensor Bernabéu', 'Estadio Santiago Bernabéu', 40.4530, -3.6883, 'conteo_vehicular', 'inactivo', '2024-10-26 16:30:00'],
      ['Sensor Príncipe Pío', 'Estación Príncipe Pío', 40.4198, -3.7176, 'flujo_vehicular', 'activo', '2024-10-28 12:35:00'],
      ['Sensor Moncloa', 'Plaza de Moncloa', 40.4354, -3.7199, 'semaforo_inteligente', 'activo', '2024-10-28 12:28:00'],
      ['Sensor Aeropuerto T4', 'Terminal 4 - Salidas', 40.4839, -3.5680, 'conteo_vehicular', 'activo', '2024-10-28 12:40:00'],
      ['Sensor M-40 Sur', 'M-40 Salida 18', 40.3478, -3.7321, 'velocidad', 'mantenimiento', '2024-10-27 14:20:00'],
      ['Sensor Las Ventas', 'Plaza de Toros Las Ventas', 40.4314, -3.6567, 'flujo_vehicular', 'activo', '2024-10-28 12:25:00']
    ];

    const insertSensor = db.prepare(`
      INSERT INTO sensores (nombre, ubicacion, latitud, longitud, tipo, estado, ultima_lectura) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    sensores.forEach(sensor => {
      insertSensor.run(sensor);
    });
    insertSensor.finalize();

    // Insertar predicciones realistas para las últimas 24 horas
    console.log('Insertando predicciones de las últimas 24 horas...');
    const predicciones = [];
    
    // Generar predicciones para cada sensor activo durante las últimas 24 horas
    const sensoresActivos = [1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15]; // IDs de sensores activos
    const modelos = ['RandomForest', 'NeuralNetwork', 'LinearRegression', 'SVM', 'GradientBoosting'];
    
    for (let hora = 23; hora >= 0; hora--) {
      sensoresActivos.forEach(sensorId => {
        const fecha = new Date();
        fecha.setHours(fecha.getHours() - hora);
        
        // Simular patrones de tráfico realistas según la hora
        let flujoBase, velocidadBase, congestionNivel;
        
        if (hora >= 6 && hora <= 9) { // Hora punta mañana
          flujoBase = 180 + Math.random() * 120;
          velocidadBase = 20 + Math.random() * 15;
          congestionNivel = Math.random() > 0.3 ? 'alto' : 'medio';
        } else if (hora >= 18 && hora <= 21) { // Hora punta tarde
          flujoBase = 160 + Math.random() * 100;
          velocidadBase = 25 + Math.random() * 20;
          congestionNivel = Math.random() > 0.4 ? 'alto' : 'medio';
        } else if (hora >= 22 || hora <= 5) { // Madrugada
          flujoBase = 30 + Math.random() * 40;
          velocidadBase = 50 + Math.random() * 20;
          congestionNivel = 'bajo';
        } else { // Resto del día
          flujoBase = 80 + Math.random() * 60;
          velocidadBase = 40 + Math.random() * 15;
          congestionNivel = Math.random() > 0.6 ? 'medio' : 'bajo';
        }
        
        predicciones.push([
          sensorId,
          fecha.toISOString().replace('T', ' ').substring(0, 19),
          Math.round(flujoBase),
          congestionNivel,
          Math.round(velocidadBase * 10) / 10,
          0.75 + Math.random() * 0.2, // Precisión entre 75% y 95%
          modelos[Math.floor(Math.random() * modelos.length)]
        ]);
      });
    }

    const insertPrediccion = db.prepare(`
      INSERT INTO predicciones (sensor_id, fecha_prediccion, flujo_vehicular, nivel_congestion, velocidad_promedio, precision_modelo, modelo_utilizado) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    predicciones.forEach(prediccion => {
      insertPrediccion.run(prediccion);
    });
    insertPrediccion.finalize();

    // Insertar rutas realistas de Madrid
    console.log('Insertando rutas realistas de Madrid...');
    const rutas = [
      [
        'Ruta Centro - Aeropuerto',
        'Puerta del Sol',
        'Aeropuerto T4',
        32.5,
        45,
        'optima',
        JSON.stringify([
          [40.4168, -3.7038], // Puerta del Sol
          [40.4197, -3.6930], // Cibeles
          [40.4521, -3.6874], // Castellana
          [40.4839, -3.5680]  // Aeropuerto T4
        ]),
        1,
        1,
        'medio',
        'Ruta directa desde el centro de Madrid al aeropuerto usando Castellana y M-14'
      ],
      [
        'Ruta Alternativa Centro - Aeropuerto',
        'Puerta del Sol',
        'Aeropuerto T4',
        38.2,
        55,
        'alternativa',
        JSON.stringify([
          [40.4168, -3.7038], // Puerta del Sol
          [40.4067, -3.6915], // Atocha
          [40.3478, -3.7321], // M-40
          [40.4839, -3.5680]  // Aeropuerto T4
        ]),
        1,
        0,
        'bajo',
        'Ruta alternativa evitando el centro, utilizando M-40 con menos tráfico'
      ],
      [
        'Ruta Universitaria',
        'Moncloa',
        'Ciudad Universitaria',
        8.3,
        18,
        'optima',
        JSON.stringify([
          [40.4354, -3.7199], // Moncloa
          [40.4465, -3.7038], // Cuatro Caminos
          [40.4521, -3.6874], // Campus
        ]),
        2,
        1,
        'bajo',
        'Ruta optimizada para estudiantes entre Moncloa y campus universitario'
      ],
      [
        'Ruta Turística Madrid',
        'Plaza Mayor',
        'Parque del Retiro',
        4.7,
        25,
        'alternativa',
        JSON.stringify([
          [40.4155, -3.7074], // Plaza Mayor
          [40.4168, -3.7038], // Puerta del Sol
          [40.4197, -3.6930], // Cibeles
          [40.4152, -3.6844]  // Retiro
        ]),
        3,
        1,
        'medio',
        'Ruta turística pasando por los principales monumentos del centro'
      ],
      [
        'Ruta Empresarial Norte',
        'Cuatro Caminos',
        'Distrito Financiero',
        15.8,
        28,
        'optima',
        JSON.stringify([
          [40.4465, -3.7038], // Cuatro Caminos
          [40.4521, -3.6874], // Castellana Norte
          [40.4720, -3.6783], // AZCA
          [40.4830, -3.6790]  // Distrito Financiero
        ]),
        2,
        0,
        'alto',
        'Ruta para el distrito empresarial durante horas punta'
      ],
      [
        'Ruta Deportiva',
        'Bernabéu',
        'Wanda Metropolitano',
        22.4,
        35,
        'alternativa',
        JSON.stringify([
          [40.4530, -3.6883], // Bernabéu
          [40.4314, -3.6567], // Las Ventas
          [40.4365, -3.5995], // M-40 Este
          [40.4365, -3.5995]  // Wanda
        ]),
        4,
        0,
        'medio',
        'Ruta entre los dos principales estadios de Madrid'
      ],
      [
        'Ruta Médica Urgente',
        'Hospital La Paz',
        'Hospital Ramón y Cajal',
        12.6,
        20,
        'optima',
        JSON.stringify([
          [40.4789, -3.6758], // La Paz
          [40.4720, -3.6783], // M-30
          [40.5210, -3.6395], // Ramón y Cajal
        ]),
        1,
        1,
        'bajo',
        'Ruta rápida entre hospitales para emergencias médicas'
      ],
      [
        'Ruta Comercial Oeste',
        'Príncipe Pío',
        'Centro Comercial Oeste',
        18.9,
        32,
        'alternativa',
        JSON.stringify([
          [40.4198, -3.7176], // Príncipe Pío
          [40.4240, -3.7127], // Plaza España
          [40.4354, -3.7199], // Moncloa
          [40.4421, -3.7856]  // Las Rozas
        ]),
        3,
        0,
        'medio',
        'Ruta hacia centros comerciales en la zona oeste de Madrid'
      ]
    ];

    const insertRuta = db.prepare(`
      INSERT INTO rutas (nombre, origen, destino, distancia, tiempo_estimado, tipo, puntos_coordenadas, usuario_id, favorita, nivel_trafico, descripcion) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    rutas.forEach(ruta => {
      insertRuta.run(ruta);
    });
    insertRuta.finalize();

    // Insertar mantenimientos programados
    console.log('Insertando mantenimientos programados...');
    const mantenimientos = [
      [6, 'preventivo', 'Calibración trimestral del sensor de flujo vehicular', '2024-11-15 09:00:00', 'programado', 'Técnico A - Juan Martínez', ''],
      [14, 'correctivo', 'Reparación de conexión de red intermitente', '2024-11-02 14:00:00', 'programado', 'Técnico B - Ana López', ''],
      [10, 'preventivo', 'Limpieza de lente y verificación de ángulo de visión', '2024-11-08 08:30:00', 'programado', 'Técnico C - Carlos Ruiz', ''],
      [3, 'correctivo', 'Actualización de firmware para mejorar precisión', '2024-10-30 16:00:00', 'completado', 'Técnico A - Juan Martínez', 'Firmware actualizado correctamente. Sensor funcionando óptimamente.'],
      [15, 'preventivo', 'Revisión general anual del sistema de conteo', '2024-11-20 10:00:00', 'programado', 'Técnico D - María García', ''],
      [8, 'correctivo', 'Sustitución de componente dañado por lluvia', '2024-10-29 11:00:00', 'completado', 'Técnico B - Ana López', 'Componente sustituido. Protección adicional instalada.']
    ];

    const insertMantenimiento = db.prepare(`
      INSERT INTO mantenimiento (sensor_id, tipo_mantenimiento, descripcion, fecha_programada, estado, tecnico_asignado, observaciones) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    mantenimientos.forEach(mantenimiento => {
      insertMantenimiento.run(mantenimiento);
    });
    insertMantenimiento.finalize();

    console.log('Datos de simulación insertados correctamente.');
    
    // Mostrar resumen de datos insertados
    db.get('SELECT COUNT(*) as count FROM usuarios', (err, row) => {
      console.log(`✅ Usuarios insertados: ${row.count}`);
    });
    
    db.get('SELECT COUNT(*) as count FROM sensores', (err, row) => {
      console.log(`✅ Sensores insertados: ${row.count}`);
    });
    
    db.get('SELECT COUNT(*) as count FROM predicciones', (err, row) => {
      console.log(`✅ Predicciones insertadas: ${row.count}`);
    });
    
    db.get('SELECT COUNT(*) as count FROM rutas', (err, row) => {
      console.log(`✅ Rutas insertadas: ${row.count}`);
    });
    
    db.get('SELECT COUNT(*) as count FROM mantenimiento', (err, row) => {
      console.log(`✅ Mantenimientos insertados: ${row.count}`);
      
      db.close((err) => {
        if (err) {
          console.error('Error cerrando la base de datos:', err.message);
        } else {
          console.log('\n🎉 Base de datos con datos de simulación lista para usar!');
        }
      });
    });
  });
}