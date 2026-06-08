// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME,
  // Configuraciones adicionales para estabilidad en red local
  ssl: false, 
  max: 20, // Cantidad máxima de conexiones en el pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000, // Espera 10 segundos antes de fallar
});

// Verificación de conexión al iniciar
pool.on('connect', () => {
  console.log('Conectado exitosamente al contenedor PostgreSQL en ' + process.env.DB_HOST);
});

pool.on('error', (err) => {
  console.error('Error inesperado en el cliente del pool:', err.message);
});

export default pool;