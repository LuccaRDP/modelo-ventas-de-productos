// Conexión a MySQL con un "pool" (varias conexiones listas para usar)
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PUERTO) || 3306,
  user: process.env.DB_USUARIO || 'root',
  password: process.env.DB_CLAVE || '',
  database: process.env.DB_NOMBRE || 'tienda_bari',
  charset: 'utf8mb4',
  dateStrings: true, // las fechas llegan como texto: '2026-11-30 13:05:00'
  connectionLimit: 5,
});

// Atajo: ejecuta una consulta y devuelve solo las filas
export async function consulta(sql, parametros = []) {
  const [filas] = await db.query(sql, parametros);
  return filas;
}
