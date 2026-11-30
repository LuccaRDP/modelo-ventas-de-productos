// Todas las llamadas al servidor pasan por acá
import { useSesion } from './store/sesion.js';

async function pedir(metodo, ruta, datos) {
  const token = useSesion.getState().token;
  const opciones = { method: metodo, headers: {} };
  if (datos !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }
  if (token) opciones.headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch('/api' + ruta, opciones);
  } catch {
    throw new Error('No hay conexión con el servidor. ¿Está prendido?');
  }
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (respuesta.status === 401 && ruta.startsWith('/panel') && ruta !== '/panel/login') {
    useSesion.getState().salir(); // la sesión venció: vuelve al login
  }
  if (!respuesta.ok) throw new Error(cuerpo.error || 'Algo salió mal');
  return cuerpo;
}

export const api = {
  get: (ruta) => pedir('GET', ruta),
  post: (ruta, datos = {}) => pedir('POST', ruta, datos),
  put: (ruta, datos = {}) => pedir('PUT', ruta, datos),
  patch: (ruta, datos = {}) => pedir('PATCH', ruta, datos),
  delete: (ruta) => pedir('DELETE', ruta),
};
