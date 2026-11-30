// Funciones que usan varias rutas: armar productos, leer la configuración y vencer reservas
import { db, consulta } from './db.js';
import { precioFinal, precioMayorista } from './precios.js';

export async function leerConfig() {
  const [c] = await consulta('SELECT * FROM configuracion WHERE id = 1');
  return { ...c, mayorista_activo: !!c.mayorista_activo, promo_2x1: !!c.promo_2x1 };
}

// Junta cada producto con sus variantes (color + talle + stock) y le agrega los precios calculados
export async function armarProductos(productos, conCosto = false) {
  if (productos.length === 0) return [];
  const ids = productos.map((p) => p.id);
  const variantes = await consulta(
    'SELECT * FROM variantes WHERE producto_id IN (?) ORDER BY id', [ids]);
  return productos.map((p) => {
    const propias = variantes.filter((v) => v.producto_id === p.id);
    const colores = [...new Set(propias.map((v) => v.color))];
    const producto = {
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      tipo: p.tipo,
      descripcion: p.descripcion,
      precio_venta: p.precio_venta,
      descuento: p.descuento,
      precio_final: precioFinal(p),
      precio_mayorista: precioMayorista(p),
      destacado: !!p.destacado,
      publicado: !!p.publicado,
      colores,
      variantes: propias.map((v) => ({ id: v.id, color: v.color, talle: v.talle, stock: v.stock })),
      stock_total: propias.reduce((suma, v) => suma + v.stock, 0),
    };
    if (conCosto) {
      producto.precio_costo = p.precio_costo;
      producto.precio_mayorista_cargado = p.precio_mayorista;
    }
    return producto;
  });
}

// Devuelve el stock de un pedido a las variantes (cuando se cancela o vence la reserva)
export async function devolverStock(conexion, numero) {
  await conexion.query(
    `UPDATE variantes v
     JOIN pedido_items i ON i.producto_id = v.producto_id AND i.color = v.color AND i.talle = v.talle
     SET v.stock = v.stock + i.cantidad
     WHERE i.pedido_numero = ?`, [numero]);
}

// Cancela los pedidos que pasaron su tiempo de reserva sin pagarse, y devuelve el stock
export async function vencerReservas() {
  const vencidos = await consulta(
    `SELECT numero FROM pedidos WHERE estado = 'Esperando pago' AND reserva_hasta < NOW()`);
  for (const { numero } of vencidos) {
    const conexion = await db.getConnection();
    try {
      await conexion.beginTransaction();
      const [r] = await conexion.query(
        `UPDATE pedidos SET estado = 'Cancelado' WHERE numero = ? AND estado = 'Esperando pago'`, [numero]);
      if (r.affectedRows) await devolverStock(conexion, numero);
      await conexion.commit();
    } catch (e) {
      await conexion.rollback();
      throw e;
    } finally {
      conexion.release();
    }
  }
}
