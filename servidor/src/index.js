// Punto de entrada del servidor
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import rutasTienda from './rutas/tienda.js';
import rutasPanel from './rutas/panel.js';
import rutasChat from './rutas/chat.js';

const app = express();
app.use(express.json({ limit: '200kb' }));

app.use('/api', rutasTienda);
app.use('/api', rutasChat);
app.use('/api/panel', rutasPanel);

app.use('/api', (req, res) => res.status(404).json({ error: 'Esa ruta no existe' }));

// Si ya hiciste "npm run build" en el cliente, el servidor también muestra la página
const carpetaDist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../cliente/dist');
if (fs.existsSync(carpetaDist)) {
  app.use(express.static(carpetaDist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(carpetaDist, 'index.html')));
}

// Manejo de errores: todos los errores terminan acá y se responden en español
app.use((err, req, res, next) => {
  if (err.estado) return res.status(err.estado).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Los datos enviados no son válidos' });
  const mensajes = {
    ECONNREFUSED: 'No se puede conectar a MySQL. ¿Está prendido? Revisá DB_HOST y DB_PUERTO en el .env',
    ER_ACCESS_DENIED_ERROR: 'MySQL rechazó el usuario o la contraseña. Revisá DB_USUARIO y DB_CLAVE en el .env',
    ER_BAD_DB_ERROR: 'No existe la base de datos. Ejecutá servidor/db/esquema.sql',
  };
  console.error(err);
  res.status(500).json({ error: mensajes[err.code] || 'Error interno del servidor' });
});

const PUERTO = Number(process.env.PUERTO) || 3000;
app.listen(PUERTO, () => console.log(`Servidor listo en http://localhost:${PUERTO}`));
