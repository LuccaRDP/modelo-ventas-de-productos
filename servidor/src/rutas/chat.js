// Chatbot de la tienda con IA (Groq, gratis).
// La clave de la IA queda en el servidor: el navegador nunca la ve.
// La IA puede usar "herramientas" (funciones nuestras) para buscar productos y pedidos reales.
import { Router } from 'express';
import { ErrorApi } from '../util.js';
import { leerConfig } from '../datos.js';
import { buscarProductos, leerPedido } from './tienda.js';

const router = Router();
const plata = (n) => '$' + Number(n).toLocaleString('es-AR');

// Las funciones que la IA puede pedir que ejecutemos
const herramientas = [
  {
    type: 'function',
    function: {
      name: 'buscar_productos',
      description: 'Busca zapatillas publicadas con stock. Todos los filtros son opcionales.',
      parameters: {
        type: 'object',
        properties: {
          buscar: { type: 'string', description: 'Texto a buscar en el nombre, por ejemplo "classic"' },
          categoria: { type: 'string', enum: ['Urbanas', 'Deportivas', 'Botitas'] },
          talle: { type: 'integer', description: 'Talle de 35 a 45' },
          color: { type: 'string', enum: ['Negro', 'Blanco', 'Gris', 'Arena', 'Oliva', 'Azul', 'Rojo', 'Marron'] },
          ofertas: { type: 'boolean', description: 'Solo productos con descuento' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'estado_pedido',
      description: 'Consulta el estado de un pedido por su número (por ejemplo 1072)',
      parameters: { type: 'object', properties: { numero: { type: 'integer' } }, required: ['numero'] },
    },
  },
];

async function ejecutarHerramienta(nombre, args) {
  if (nombre === 'buscar_productos') {
    const productos = await buscarProductos(args);
    return productos.slice(0, 6).map((p) => ({
      id: p.id, nombre: p.nombre, categoria: p.categoria, precio: plata(p.precio_final),
      descuento: p.descuento ? `${p.descuento}%` : 'no', mayorista: plata(p.precio_mayorista),
      colores: p.colores.join(', '),
      talles_con_stock: [...new Set(p.variantes.filter((v) => v.stock > 0 && (!args.color || v.color === args.color)).map((v) => v.talle))].join(', '),
    }));
  }
  if (nombre === 'estado_pedido') {
    try {
      const p = await leerPedido(Number(args.numero));
      return { numero: p.numero, estado: p.estado, total: plata(p.total), entrega: p.entrega, pares: p.items.reduce((s, i) => s + i.cantidad, 0) };
    } catch {
      return { error: 'No existe ese pedido' };
    }
  }
  return { error: 'Herramienta desconocida' };
}

async function preguntarIA(mensajes) {
  const respuesta = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODELO || 'llama-3.3-70b-versatile',
      messages: mensajes, tools: herramientas, temperature: 0.4, max_tokens: 500,
    }),
  });
  if (!respuesta.ok) {
    console.error('Groq respondió', respuesta.status, await respuesta.text());
    throw new ErrorApi(502, 'El asistente no está disponible ahora. Escribinos por WhatsApp.');
  }
  const datos = await respuesta.json();
  return datos.choices[0].message;
}

// POST /api/chat  { mensajes: [{ role: 'user' | 'assistant', content }] }
router.post('/chat', async (req, res) => {
  if (!process.env.GROQ_API_KEY) {
    throw new ErrorApi(503, 'El asistente todavía no está configurado (falta GROQ_API_KEY en el .env). Escribinos por WhatsApp.');
  }
  const historial = (req.body.mensajes || [])
    .filter((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  if (historial.length === 0) throw new ErrorApi(400, 'Escribí un mensaje');

  const c = await leerConfig();
  const instrucciones = `Sos el asistente de ${c.nombre_tienda}, una tienda de zapatillas de Argentina.
Respondé corto (máximo 4 líneas), amable y en español rioplatense.
Usá las herramientas para buscar productos, precios, talles y pedidos reales. Nunca inventes precios ni stock.
Datos de la tienda:
- Talles del 35 al 45. Envíos a domicilio o retiro en el local.
- Pagos: transferencia, efectivo o tarjeta con link de pago.
- Al confirmar un pedido, el stock se reserva ${c.minutos_reserva} minutos hasta que se pague.
- Mayorista: ${c.mayorista_activo ? `desde ${c.minimo_mayorista} pares (se pueden combinar modelos, talles y colores) se aplica precio mayorista` : 'por ahora no está disponible'}.
- Promo 2x1: ${c.promo_2x1 ? 'ACTIVA. Llevando 2 pares, el más barato es gratis. Se puede combinar cualquier modelo, talle y color' : 'no hay promo 2x1 activa ahora'}.
- WhatsApp para hablar con una persona: https://wa.me/${c.whatsapp}
Si no sabés algo, ofrecé el WhatsApp.`;

  const mensajes = [{ role: 'system', content: instrucciones }, ...historial];
  // Hasta 3 vueltas: la IA pide una herramienta, se la damos, y vuelve a responder
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const mensaje = await preguntarIA(mensajes);
    if (!mensaje.tool_calls?.length) return res.json({ respuesta: mensaje.content });
    mensajes.push(mensaje);
    for (const llamada of mensaje.tool_calls) {
      let args = {};
      try { args = JSON.parse(llamada.function.arguments || '{}'); } catch { /* argumentos vacíos */ }
      const resultado = await ejecutarHerramienta(llamada.function.name, args);
      mensajes.push({ role: 'tool', tool_call_id: llamada.id, content: JSON.stringify(resultado) });
    }
  }
  res.json({ respuesta: `Perdón, no pude resolverlo. Escribinos por WhatsApp: https://wa.me/${c.whatsapp}` });
});

export default router;
