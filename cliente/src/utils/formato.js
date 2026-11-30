// Funciones chicas de formato que se usan en muchas pantallas

export const plata = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('es-AR');

export const fecha = (texto) => {
  if (!texto) return '';
  const [dia, hora] = texto.split(' ');
  const [a, m, d] = dia.split('-');
  return `${d}/${m}/${a}${hora ? ' ' + hora.slice(0, 5) : ''}`;
};

// Link de WhatsApp con un mensaje ya escrito
export const linkWhatsapp = (numero, mensaje) => `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

// Mensaje que se manda por WhatsApp al confirmar un pedido
export function mensajePedido(pedido) {
  const lineas = [];
  if (pedido.tipo === 'Mayorista') lineas.push('*PEDIDO MAYORISTA*');
  if (pedido.promo === '2x1') lineas.push('*PROMO 2x1*');
  lineas.push(`Hola! Hice el pedido #${pedido.numero} a nombre de ${pedido.cliente_nombre}.`, '');
  for (const i of pedido.items) lineas.push(`• ${i.cantidad} x ${i.nombre} ${i.color} T${i.talle} - ${plata(i.precio * i.cantidad)}`);
  lineas.push('');
  if (pedido.descuento_promo > 0) lineas.push(`Descuento 2x1: -${plata(pedido.descuento_promo)}`);
  lineas.push(`*Total: ${plata(pedido.total)}*`, `Pago: ${pedido.pago}`, `Entrega: ${pedido.entrega}${pedido.direccion ? ' - ' + pedido.direccion : ''}`);
  return lineas.join('\n');
}

export const TALLES = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45];
export const CATEGORIAS = ['Urbanas', 'Deportivas', 'Botitas'];
export const ESTADOS = ['Esperando pago', 'Pagado', 'Enviado', 'Entregado', 'Cancelado'];

// Color de cada estado del pedido
export const COLOR_ESTADO = {
  'Esperando pago': 'bg-arena/60 text-tinta',
  Pagado: 'bg-salvia/40 text-verde',
  Enviado: 'bg-oliva/15 text-oliva',
  Entregado: 'bg-verde text-white',
  Cancelado: 'bg-tinta/10 text-tinta/50 line-through',
};
