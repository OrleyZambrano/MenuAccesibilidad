import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.sqlite');

console.log('Actualizando estructura de la base de datos...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
    process.exit(1);
  } else {
    console.log('Conectado a la base de datos SQLite.');
    updateDatabase();
  }
});

function updateDatabase() {
  db.serialize(() => {
    // Agregar columna nivel_trafico a la tabla rutas
    db.run(`
      ALTER TABLE rutas ADD COLUMN nivel_trafico TEXT DEFAULT 'medio'
    `, (err) => {
      if (err) {
        console.log('La columna nivel_trafico ya existe o no se pudo agregar:', err.message);
      } else {
        console.log('Columna nivel_trafico agregada correctamente');
      }
    });

    // Agregar columna descripcion a la tabla rutas si no existe
    db.run(`
      ALTER TABLE rutas ADD COLUMN descripcion TEXT
    `, (err) => {
      if (err) {
        console.log('La columna descripcion ya existe o no se pudo agregar:', err.message);
      } else {
        console.log('Columna descripcion agregada correctamente');
      }
    });

    // Actualizar datos existentes con valores por defecto
    db.run(`
      UPDATE rutas SET nivel_trafico = 'medio' WHERE nivel_trafico IS NULL
    `, (err) => {
      if (err) {
        console.error('Error actualizando nivel_trafico:', err.message);
      } else {
        console.log('Datos de nivel_trafico actualizados');
      }
    });

    // Verificar estructura de la tabla
    db.all(`PRAGMA table_info(rutas)`, (err, rows) => {
      if (err) {
        console.error('Error obteniendo info de la tabla:', err.message);
      } else {
        console.log('Estructura actual de la tabla rutas:');
        rows.forEach(row => {
          console.log(`- ${row.name}: ${row.type} (default: ${row.dflt_value})`);
        });
      }
      
      db.close((err) => {
        if (err) {
          console.error('Error cerrando la base de datos:', err.message);
        } else {
          console.log('Base de datos actualizada y cerrada correctamente.');
        }
      });
    });
  });
}