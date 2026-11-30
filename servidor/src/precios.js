// Toda la lógica de precios en un solo lugar.
// El cliente (React) tiene una copia en cliente/src/utils/precios.js para mostrar los números,
// pero el que manda es este archivo: el total del pedido siempre se calcula acá.

// Precio de venta con el descuento aplicado
export function precioFinal(producto) {
  return Math.round(producto.precio_venta * (1 - producto.descuento / 100));
}

// Precio mayorista por par (nunca más caro que el precio final)
export function precioMayorista(producto) {
  return Math.min(precioFinal(producto), producto.precio_mayorista || precioFinal(producto));
}

// Promo 2x1: se ordenan los pares del más caro al más barato y cada segundo par es gratis
export function descuento2x1(precios) {
  const ordenados = [...precios].sort((a, b) => b - a);
  let descuento = 0;
  for (let i = 1; i < ordenados.length; i += 2) descuento += ordenados[i];
  return descuento;
}

// Calcula el carrito: normal, mayorista o 2x1.
// items: [{ precio, precioMayorista, cantidad }]
// config: { mayorista_activo, minimo_mayorista, promo_2x1 }
// Si el pedido califica para mayorista y para 2x1, se aplica lo que más le conviene al cliente.
export function calcularCarrito(items, config) {
  const pares = items.reduce((suma, i) => suma + i.cantidad, 0);
  const subtotal = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);

  const esMayorista = !!config.mayorista_activo && pares >= config.minimo_mayorista;
  const totalMayorista = esMayorista
    ? items.reduce((suma, i) => suma + Math.min(i.precio, i.precioMayorista || i.precio) * i.cantidad, 0)
    : null;

  // Una entrada por cada par, para calcular el 2x1
  const unidades = items.flatMap((i) => Array(i.cantidad).fill(i.precio));
  const ahorro2x1 = config.promo_2x1 ? descuento2x1(unidades) : 0;
  const total2x1 = ahorro2x1 > 0 ? subtotal - ahorro2x1 : null;

  let modo = 'normal';
  let total = subtotal;
  if (totalMayorista !== null && (total2x1 === null || totalMayorista <= total2x1)) {
    modo = 'mayorista';
    total = totalMayorista;
  } else if (total2x1 !== null) {
    modo = '2x1';
    total = total2x1;
  }
  return { pares, subtotal, total, modo, descuento2x1: modo === '2x1' ? ahorro2x1 : 0 };
}
