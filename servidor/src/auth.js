// Inicio de sesión del panel del vendedor.
// Es simple a propósito: el usuario y la contraseña están en el .env,
// y cada sesión es un código al azar (token) que el navegador manda en cada pedido.
import crypto from 'node:crypto';
import { ErrorApi } from './util.js';

const sesiones = new Map(); // token -> vence (milisegundos)
const DURACION = 12 * 60 * 60 * 1000; // 12 horas

export function iniciarSesion(usuario, clave) {
  const usuarioOk = usuario === (process.env.ADMIN_USUARIO || 'admin');
  const claveOk = clave === (process.env.ADMIN_CLAVE || 'omega123');
  if (!usuarioOk || !claveOk) throw new ErrorApi(401, 'Usuario o contraseña incorrectos');
  const token = crypto.randomBytes(24).toString('hex');
  sesiones.set(token, Date.now() + DURACION);
  return token;
}

export function cerrarSesion(token) {
  sesiones.delete(token);
}

// Middleware: deja pasar solo si el pedido trae un token válido
export function soloVendedor(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const vence = sesiones.get(token);
  if (!vence || vence < Date.now()) {
    sesiones.delete(token);
    return next(new ErrorApi(401, 'Tu sesión venció. Volvé a ingresar.'));
  }
  next();
}
