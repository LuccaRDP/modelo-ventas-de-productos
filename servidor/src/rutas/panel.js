// Rutas del panel del vendedor. Todas (menos el login) piden sesión iniciada.
import { Router } from 'express';
import { db, consulta } from '../db.js';
import { ErrorApi, idValido, TALLES, COLORES, CATEGORIAS, ESTADOS } from '../util.js';
import { iniciarSesion, cerrarSesion, soloVendedor } from '../auth.js';
import { armarProductos, leerConfig, vencerReservas, devolverStock } from '../datos.js';
import { leerPedido } from './tienda.js';

const router = Router();

// ---------- Sesión ----------
router.post('/login', (req, res) => {
  res.json({ token: iniciarSesion(req.body.usuario, req.body.clave) });
});

router.use(soloVendedor); // de acá para abajo, solo con sesión

router.post('/logout', (req, res) => {
  cerrarSesion((req.headers.authorization || '').replace('Bearer ', ''));
  res.json({ ok: true });
});

// ---------- Resumen ----------
const VENTA = `estado IN ('Pagado','Enviado','Entregado')`;

router.get('/resumen', async (req, res) => {
  await vencerReservas();
  const [mes] = await consulta(
    `SELECT COUNT(*) AS pedidos, COALESCE(SUM(p.total), 0) AS ventas,
       COALESCE(SUM(p.total) - (SELECT COALESCE(SUM(i.costo * i.cantidad), 0) FROM pedido_items i
         JOIN pedidos x ON x.numero = i.pedido_numero
         WHERE x.${VENTA} AND DATE_FORMAT(x.creado, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')), 0) AS ganancia
     FROM pedidos p
     WHERE p.${VENTA} AND DATE_FORMAT(p.creado, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')`);
  const [pendientes] = await consulta(`SELECT COUNT(*) AS cantidad FROM pedidos WHERE estado = 'Esperando pago'`);
  const meses = await consulta(
    `SELECT DATE_FORMAT(creado, '%Y-%m') AS mes, SUM(total) AS ventas, COUNT(*) AS pedidos
     FROM pedidos WHERE ${VENTA} AND creado >= DATE_SUB(DATE_FORMAT(NOW(), '%Y-%m-01'), INTERVAL 5 MONTH)
     GROUP BY mes ORDER BY mes`);
  const masVendidos = await consulta(
    `SELECT i.nombre, SUM(i.cantidad) AS pares, SUM(i.precio * i.cantidad) AS ventas
     FROM pedido_items i JOIN pedidos p ON p.numero = i.pedido_numero
     WHERE p.${VENTA} AND p.creado >= DATE_SUB(NOW(), INTERVAL 90 DAY)
     GROUP BY i.nombre ORDER BY pares DESC LIMIT 5`);
  const reponer = await consulta(
    `SELECT p.id, p.nombre, SUM(v.stock) AS stock, SUM(v.stock = 0) AS agotados
     FROM productos p JOIN variantes v ON v.producto_id = p.id
     WHERE p.publicado = TRUE
     GROUP BY p.id HAVING stock <= 25 OR agotados >= 6
     ORDER BY stock LIMIT 6`);
  res.json({
    ventas_mes: Number(mes.ventas), ganancia_mes: Number(mes.ganancia), pedidos_mes: mes.pedidos,
    esperando_pago: pendientes.cantidad,
    meses: meses.map((m) => ({ ...m, ventas: Number(m.ventas) })),
    mas_vendidos: masVendidos.map((m) => ({ ...m, pares: Number(m.pares), ventas: Number(m.ventas) })),
    reponer: reponer.map((r) => ({ ...r, stock: Number(r.stock), agotados: Number(r.agotados) })),
  });
});

// ---------- Productos ----------
router.get('/productos', async (req, res) => {
  res.json(await armarProductos(await consulta('SELECT * FROM productos ORDER BY id'), true));
});

function validarProducto(b) {
  if (!b.nombre?.trim()) throw new ErrorApi(400, 'El producto necesita un nombre');
  if (!CATEGORIAS.includes(b.categoria)) throw new ErrorApi(400, 'Elegí una categoría');
  const costo = Number(b.precio_costo), venta = Number(b.precio_venta), desc = Number(b.descuento) || 0;
  if (!(costo > 0) || !(venta > 0)) throw new ErrorApi(400, 'El costo y el precio tienen que ser mayores a 0');
  if (desc < 0 || desc > 90) throw new ErrorApi(400, 'El descuento tiene que estar entre 0 y 90%');
  if (venta * (1 - desc / 100) < costo) throw new ErrorApi(400, 'Con ese descuento vendés por debajo del costo');
  const mayorista = Number(b.precio_mayorista) || Math.round((venta * 0.75) / 100) * 100;
  if (mayorista < costo) throw new ErrorApi(400, 'El precio mayorista no puede ser menor al costo');
  if (mayorista > venta) throw new ErrorApi(400, 'El precio mayorista tiene que ser menor al de venta');
  const colores = (b.colores || []).filter((c) => COLORES.includes(c));
  if (colores.length === 0) throw new ErrorApi(400, 'Elegí al menos un color');
  return {
    datos: {
      nombre: b.nombre.trim(), categoria: b.categoria, tipo: b.tipo === 'alta' ? 'alta' : 'baja',
      descripcion: b.descripcion?.trim() || '', precio_costo: costo, precio_venta: venta, descuento: desc,
      precio_mayorista: mayorista, destacado: !!b.destacado, publicado: b.publicado !== false,
    },
    colores,
  };
}

// Crea las variantes (talles 35 al 45, stock 0) de los colores nuevos y borra las de los colores quitados
async function sincronizarColores(conexion, productoId, colores) {
  await conexion.query('DELETE FROM variantes WHERE producto_id = ? AND color NOT IN (?)', [productoId, colores]);
  for (const color of colores) {
    for (const talle of TALLES) {
      await conexion.query('INSERT IGNORE INTO variantes (producto_id, color, talle, stock) VALUES (?, ?, ?, 0)', [productoId, color, talle]);
    }
  }
}

router.post('/productos', async (req, res) => {
  const { datos, colores } = validarProducto(req.body);
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [r] = await conexion.query('INSERT INTO productos SET ?', [datos]);
    await sincronizarColores(conexion, r.insertId, colores);
    await conexion.commit();
    res.status(201).json({ id: r.insertId });
  } catch (e) { await conexion.rollback(); throw e; } finally { conexion.release(); }
});

router.put('/productos/:id', async (req, res) => {
  const id = idValido(req.params.id);
  const { datos, colores } = validarProducto(req.body);
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [r] = await conexion.query('UPDATE productos SET ? WHERE id = ?', [datos, id]);
    if (!r.affectedRows) throw new ErrorApi(404, 'Producto no encontrado');
    await sincronizarColores(conexion, id, colores);
    await conexion.commit();
    res.json({ ok: true });
  } catch (e) { await conexion.rollback(); throw e; } finally { conexion.release(); }
});

// Publicar u ocultar sin abrir el formulario
router.patch('/productos/:id/publicado', async (req, res) => {
  await consulta('UPDATE productos SET publicado = ? WHERE id = ?', [!!req.body.publicado, idValido(req.params.id)]);
  res.json({ ok: true });
});

router.delete('/productos/:id', async (req, res) => {
  const r = await consulta('DELETE FROM productos WHERE id = ?', [idValido(req.params.id)]);
  if (!r.affectedRows) throw new ErrorApi(404, 'Producto no encontrado');
  res.json({ ok: true });
});

// ---------- Stock ----------
// PUT /api/panel/variantes/:id  { stock }
router.put('/variantes/:id', async (req, res) => {
  const stock = Number(req.body.stock);
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) throw new ErrorApi(400, 'El stock tiene que ser un número entre 0 y 9999');
  await consulta('UPDATE variantes SET stock = ? WHERE id = ?', [stock, idValido(req.params.id)]);
  res.json({ ok: true });
});

// ---------- Pedidos ----------
router.get('/pedidos', async (req, res) => {
  await vencerReservas();
  const pedidos = await consulta(
    `SELECT *, GREATEST(TIMESTAMPDIFF(SECOND, NOW(), reserva_hasta), 0) AS segundos_reserva
     FROM pedidos ORDER BY numero DESC LIMIT 200`);
  const items = pedidos.length
    ? await consulta('SELECT * FROM pedido_items WHERE pedido_numero IN (?) ORDER BY id', [pedidos.map((p) => p.numero)])
    : [];
  res.json(pedidos.map((p) => ({ ...p, items: items.filter((i) => i.pedido_numero === p.numero) })));
});

// Cambiar el estado. Si se cancela, el stock vuelve. Un pedido cancelado no se puede reactivar.
router.put('/pedidos/:numero/estado', async (req, res) => {
  const numero = idValido(req.params.numero);
  const { estado } = req.body;
  if (!ESTADOS.includes(estado)) throw new ErrorApi(400, 'Estado no válido');
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [[pedido]] = await conexion.query('SELECT estado FROM pedidos WHERE numero = ? FOR UPDATE', [numero]);
    if (!pedido) throw new ErrorApi(404, 'Pedido no encontrado');
    if (pedido.estado === 'Cancelado') throw new ErrorApi(400, 'Un pedido cancelado no se puede reactivar. Que el cliente haga uno nuevo.');
    await conexion.query(
      `UPDATE pedidos SET estado = ?, reserva_hasta = IF(? = 'Esperando pago', reserva_hasta, NULL) WHERE numero = ?`,
      [estado, estado, numero]);
    if (estado === 'Cancelado') await devolverStock(conexion, numero);
    await conexion.commit();
    res.json(await leerPedido(numero));
  } catch (e) { await conexion.rollback(); throw e; } finally { conexion.release(); }
});

// Darle más tiempo de reserva a un pedido que todavía no se pagó
router.post('/pedidos/:numero/extender', async (req, res) => {
  const numero = idValido(req.params.numero);
  const minutos = Math.min(Math.max(Number(req.body.minutos) || 60, 5), 24 * 60);
  const r = await consulta(
    `UPDATE pedidos SET reserva_hasta = DATE_ADD(GREATEST(reserva_hasta, NOW()), INTERVAL ? MINUTE)
     WHERE numero = ? AND estado = 'Esperando pago'`, [minutos, numero]);
  if (!r.affectedRows) throw new ErrorApi(400, 'Solo se puede extender un pedido que está esperando el pago');
  res.json(await leerPedido(numero));
});

// ---------- Configuración ----------
router.get('/config', async (req, res) => {
  res.json(await leerConfig());
});

// Se puede mandar todo junto o solo un campo (por ejemplo, solo promo_2x1)
router.put('/config', async (req, res) => {
  const b = req.body;
  const datos = {};
  if (b.nombre_tienda !== undefined) {
    if (!String(b.nombre_tienda).trim()) throw new ErrorApi(400, 'La tienda necesita un nombre');
    datos.nombre_tienda = String(b.nombre_tienda).trim().slice(0, 60);
  }
  if (b.whatsapp !== undefined) {
    // Se guarda en el formato que usa WhatsApp: 549 + código de área + número, sin 0 ni 15
    let numero = String(b.whatsapp).replace(/\D/g, '').replace(/^0+/, '');
    if (!numero.startsWith('54')) numero = '549' + numero;
    if (numero.length < 12 || numero.length > 13) throw new ErrorApi(400, 'Revisá el WhatsApp: código de área + número, sin 0 ni 15');
    datos.whatsapp = numero;
  }
  if (b.instagram !== undefined) datos.instagram = String(b.instagram).replace('@', '').trim();
  if (b.facebook !== undefined) datos.facebook = String(b.facebook).trim();
  if (b.minutos_reserva !== undefined) {
    const m = Number(b.minutos_reserva);
    if (!Number.isInteger(m) || m < 10 || m > 1440) throw new ErrorApi(400, 'La reserva tiene que ser entre 10 y 1440 minutos');
    datos.minutos_reserva = m;
  }
  if (b.mayorista_activo !== undefined) datos.mayorista_activo = !!b.mayorista_activo;
  if (b.minimo_mayorista !== undefined) {
    const m = Number(b.minimo_mayorista);
    if (!Number.isInteger(m) || m < 2 || m > 200) throw new ErrorApi(400, 'El mínimo mayorista tiene que ser entre 2 y 200 pares');
    datos.minimo_mayorista = m;
  }
  if (b.promo_2x1 !== undefined) datos.promo_2x1 = !!b.promo_2x1;
  if (Object.keys(datos).length === 0) throw new ErrorApi(400, 'No hay datos para guardar');
  await consulta('UPDATE configuracion SET ? WHERE id = 1', [datos]);
  res.json(await leerConfig());
});

export default router;
