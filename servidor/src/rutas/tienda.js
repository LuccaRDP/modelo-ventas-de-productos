// Rutas públicas: lo que usa la tienda (catálogo, producto, pedido)
import { Router } from 'express';
import { db, consulta } from '../db.js';
import { ErrorApi, idValido, TALLES } from '../util.js';
import { armarProductos, leerConfig, vencerReservas } from '../datos.js';
import { calcularCarrito, precioFinal, precioMayorista } from '../precios.js';

const router = Router();

// GET /api/config -> datos públicos de la tienda
router.get('/config', async (req, res) => {
  const c = await leerConfig();
  res.json({
    nombre_tienda: c.nombre_tienda,
    whatsapp: c.whatsapp,
    instagram: c.instagram,
    facebook: c.facebook,
    minutos_reserva: c.minutos_reserva,
    mayorista_activo: c.mayorista_activo,
    minimo_mayorista: c.minimo_mayorista,
    promo_2x1: c.promo_2x1,
  });
});

// Busca productos publicados con filtros. La usa el catálogo y también el chatbot.
export async function buscarProductos({ buscar, categoria, talle, color, ofertas, destacados, orden } = {}) {
  let sql = 'SELECT * FROM productos WHERE publicado = TRUE';
  const valores = [];
  if (buscar) { sql += ' AND (nombre LIKE ? OR descripcion LIKE ?)'; valores.push(`%${buscar}%`, `%${buscar}%`); }
  if (categoria) { sql += ' AND categoria = ?'; valores.push(categoria); }
  if (ofertas) sql += ' AND descuento > 0';
  if (destacados) sql += ' AND destacado = TRUE';
  if (talle || color) {
    // Solo modelos que tienen stock en ese talle y/o color
    sql += ' AND id IN (SELECT producto_id FROM variantes WHERE stock > 0';
    if (talle) { sql += ' AND talle = ?'; valores.push(Number(talle)); }
    if (color) { sql += ' AND color = ?'; valores.push(color); }
    sql += ')';
  }
  sql += ' ORDER BY destacado DESC, id';
  let productos = await armarProductos(await consulta(sql, valores));
  if (orden === 'menor') productos.sort((a, b) => a.precio_final - b.precio_final);
  if (orden === 'mayor') productos.sort((a, b) => b.precio_final - a.precio_final);
  if (orden === 'nombre') productos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  return productos;
}

// GET /api/productos?buscar=&categoria=&talle=&color=&ofertas=1&destacados=1&orden=
router.get('/productos', async (req, res) => {
  const q = req.query;
  res.json(await buscarProductos({ ...q, ofertas: q.ofertas === '1', destacados: q.destacados === '1' }));
});

// GET /api/productos/:id
router.get('/productos/:id', async (req, res) => {
  const filas = await consulta('SELECT * FROM productos WHERE id = ? AND publicado = TRUE', [idValido(req.params.id)]);
  if (!filas.length) throw new ErrorApi(404, 'Este producto no existe o no está publicado');
  const [producto] = await armarProductos(filas);
  res.json(producto);
});

// POST /api/pedidos -> confirma un pedido, reserva el stock y devuelve el número
router.post('/pedidos', async (req, res) => {
  const { cliente_nombre, cliente_telefono, entrega, direccion, pago, items } = req.body;
  if (!cliente_nombre?.trim()) throw new ErrorApi(400, 'Escribí tu nombre');
  const telefono = String(cliente_telefono || '').replace(/\D/g, '');
  if (telefono.length < 8) throw new ErrorApi(400, 'Escribí un celular válido, con código de área');
  if (!['Retiro en el local', 'Envío a domicilio'].includes(entrega)) throw new ErrorApi(400, 'Elegí cómo lo recibís');
  if (entrega === 'Envío a domicilio' && !direccion?.trim()) throw new ErrorApi(400, 'Escribí la dirección de envío');
  if (!['Transferencia', 'Efectivo', 'Tarjeta (link de pago)'].includes(pago)) throw new ErrorApi(400, 'Elegí la forma de pago');
  if (!Array.isArray(items) || items.length === 0) throw new ErrorApi(400, 'El carrito está vacío');

  await vencerReservas(); // libera el stock de reservas vencidas antes de mirar el stock
  const config = await leerConfig();
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const lineas = [];
    for (const item of items) {
      const cantidad = Number(item.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 1) throw new ErrorApi(400, 'Cantidad no válida');
      if (!TALLES.includes(Number(item.talle))) throw new ErrorApi(400, 'Talle no válido');
      // FOR UPDATE bloquea la fila: si dos personas compran el último par a la vez, solo una lo consigue
      const [[fila]] = await conexion.query(
        `SELECT v.id AS variante_id, v.stock, p.*
         FROM variantes v JOIN productos p ON p.id = v.producto_id
         WHERE v.producto_id = ? AND v.color = ? AND v.talle = ? AND p.publicado = TRUE
         FOR UPDATE`, [Number(item.producto_id), item.color, Number(item.talle)]);
      if (!fila) throw new ErrorApi(400, 'Uno de los productos ya no está disponible');
      if (fila.stock < cantidad) {
        throw new ErrorApi(409, `Del ${fila.nombre} ${item.color} talle ${item.talle} quedan ${fila.stock}. Ajustá la cantidad.`);
      }
      lineas.push({ fila, cantidad, color: item.color, talle: Number(item.talle) });
    }

    // El servidor calcula el total: así nadie puede cambiar los precios desde el navegador
    const calculo = calcularCarrito(
      lineas.map((l) => ({ precio: precioFinal(l.fila), precioMayorista: precioMayorista(l.fila), cantidad: l.cantidad })),
      config);
    const esMayorista = calculo.modo === 'mayorista';

    const [resultado] = await conexion.query(
      `INSERT INTO pedidos (cliente_nombre, cliente_telefono, entrega, direccion, pago, tipo, promo, descuento_promo, total, reserva_hasta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
      [cliente_nombre.trim(), telefono, entrega, entrega === 'Envío a domicilio' ? direccion.trim() : null, pago,
        esMayorista ? 'Mayorista' : 'Minorista', calculo.modo === '2x1' ? '2x1' : null, calculo.descuento2x1,
        calculo.total, config.minutos_reserva]);
    const numero = resultado.insertId;

    for (const l of lineas) {
      await conexion.query(
        'INSERT INTO pedido_items (pedido_numero, producto_id, nombre, color, talle, cantidad, precio, costo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [numero, l.fila.id, l.fila.nombre, l.color, l.talle, l.cantidad,
          esMayorista ? precioMayorista(l.fila) : precioFinal(l.fila), l.fila.precio_costo]);
      await conexion.query('UPDATE variantes SET stock = stock - ? WHERE id = ?', [l.cantidad, l.fila.variante_id]);
    }
    await conexion.commit();
    res.status(201).json({ numero });
  } catch (e) {
    await conexion.rollback();
    throw e;
  } finally {
    conexion.release();
  }
});

// Lee un pedido con sus productos (lo usa la tienda, el panel y el chatbot)
export async function leerPedido(numero) {
  const [pedido] = await consulta(
    `SELECT *, GREATEST(TIMESTAMPDIFF(SECOND, NOW(), reserva_hasta), 0) AS segundos_reserva
     FROM pedidos WHERE numero = ?`, [numero]);
  if (!pedido) throw new ErrorApi(404, `No existe el pedido #${numero}`);
  pedido.items = await consulta('SELECT * FROM pedido_items WHERE pedido_numero = ? ORDER BY id', [numero]);
  return pedido;
}

// GET /api/pedidos/:numero -> la página "Pedido recibido"
router.get('/pedidos/:numero', async (req, res) => {
  await vencerReservas();
  const pedido = await leerPedido(idValido(req.params.numero));
  // Al cliente no le mostramos el costo de los productos
  pedido.items = pedido.items.map(({ costo, ...resto }) => resto);
  res.json(pedido);
});

export default router;
