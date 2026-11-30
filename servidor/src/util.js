// Error con código HTTP (400, 401, 404...) para responderle al navegador
export class ErrorApi extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export function idValido(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new ErrorApi(400, 'Id no válido');
  return id;
}

export const TALLES = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45];
export const COLORES = ['Negro', 'Blanco', 'Gris', 'Arena', 'Oliva', 'Azul', 'Rojo', 'Marron'];
export const CATEGORIAS = ['Urbanas', 'Deportivas', 'Botitas'];
export const ESTADOS = ['Esperando pago', 'Pagado', 'Enviado', 'Entregado', 'Cancelado'];
