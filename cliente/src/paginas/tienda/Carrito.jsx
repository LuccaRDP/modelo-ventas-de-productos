// Carrito y formulario para confirmar el pedido
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { useCarrito } from '../../store/carrito.js';
import { useConfig } from '../../store/config.js';
import Zapatilla from '../../componentes/Zapatilla.jsx';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata } from '../../utils/formato.js';
import { calcularCarrito } from '../../utils/precios.js';

const VACIO = { cliente_nombre: '', cliente_telefono: '', entrega: 'Retiro en el local', direccion: '', pago: 'Transferencia' };

export default function Carrito() {
  const navegar = useNavigate();
  const config = useConfig((s) => s.config);
  const { items, cambiarCantidad, quitar, vaciar } = useCarrito();
  const [datos, setDatos] = useState(VACIO);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (items.length === 0) {
    return (
      <div className="tarjeta mx-auto max-w-md p-10 text-center">
        <p className="text-lg font-semibold">Tu carrito está vacío</p>
        <Link to="/catalogo" className="btn-primario mt-4">Ver catálogo</Link>
      </div>
    );
  }

  const calculo = calcularCarrito(items, config || {});
  const faltanMayorista = config?.mayorista_activo ? config.minimo_mayorista - calculo.pares : 0;
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function confirmar(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const { numero } = await api.post('/pedidos', {
        ...datos,
        items: items.map(({ producto_id, color, talle, cantidad }) => ({ producto_id, color, talle, cantidad })),
      });
      vaciar();
      navegar(`/pedido/${numero}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Tu carrito</h1>

        {calculo.modo === 'mayorista' && (
          <Mensaje tipo="ok"><b>¡Precio mayorista aplicado!</b> Llevás {calculo.pares} pares.</Mensaje>
        )}
        {calculo.modo === '2x1' && (
          <Mensaje tipo="ok"><b>Promo 2x1 aplicada:</b> te ahorrás {plata(calculo.descuento2x1)}.</Mensaje>
        )}
        {config?.promo_2x1 && calculo.pares % 2 === 1 && (
          <Mensaje tipo="info">Sumá 1 par más y aprovechá el 2x1. <Link to="/catalogo" className="font-semibold underline">Elegir otro</Link></Mensaje>
        )}
        {calculo.modo !== 'mayorista' && faltanMayorista > 0 && faltanMayorista <= 3 && (
          <Mensaje tipo="info">Te faltan {faltanMayorista} pares para el precio mayorista.</Mensaje>
        )}

        {items.map((i) => (
          <div key={i.clave} className="tarjeta flex items-center gap-4 p-3">
            <div className="w-24 shrink-0 rounded-xl bg-crema p-2"><Zapatilla color={i.color} tipo={i.tipo} /></div>
            <div className="flex-1">
              <p className="font-semibold">{i.nombre}</p>
              <p className="text-sm text-tinta/60">{i.color} · Talle {i.talle}</p>
              <p className="text-sm">
                {calculo.modo === 'mayorista'
                  ? <><span className="font-semibold text-verde">{plata(Math.min(i.precio, i.precioMayorista))}</span> <span className="text-tinta/40 line-through">{plata(i.precio)}</span></>
                  : plata(i.precio)}
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-tinta/20">
              <button className="px-2 py-1" onClick={() => cambiarCantidad(i.clave, i.cantidad - 1)} aria-label="Restar">−</button>
              <span className="w-7 text-center text-sm font-semibold">{i.cantidad}</span>
              <button className="px-2 py-1" onClick={() => cambiarCantidad(i.clave, i.cantidad + 1)} aria-label="Sumar" disabled={i.cantidad >= i.stock}>+</button>
            </div>
            <button className="text-sm text-tinta/50 hover:text-red-700" onClick={() => quitar(i.clave)}>Quitar</button>
          </div>
        ))}
      </section>

      <form onSubmit={confirmar} className="tarjeta h-fit space-y-4 p-5">
        <div className="space-y-1 border-b border-tinta/10 pb-4 text-sm">
          <div className="flex justify-between"><span>Subtotal ({calculo.pares} pares)</span><span>{plata(calculo.subtotal)}</span></div>
          {calculo.modo === 'mayorista' && (
            <div className="flex justify-between text-verde"><span>Descuento mayorista</span><span>-{plata(calculo.subtotal - calculo.total)}</span></div>
          )}
          {calculo.modo === '2x1' && (
            <div className="flex justify-between text-verde"><span>Promo 2x1</span><span>-{plata(calculo.descuento2x1)}</span></div>
          )}
          <div className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span>{plata(calculo.total)}</span></div>
        </div>

        <div>
          <label className="etiqueta" htmlFor="nombre">Nombre y apellido</label>
          <input id="nombre" name="cliente_nombre" className="campo" value={datos.cliente_nombre} onChange={cambiar} required />
        </div>
        <div>
          <label className="etiqueta" htmlFor="telefono">Celular (WhatsApp)</label>
          <input id="telefono" name="cliente_telefono" className="campo" placeholder="381 555 1234" value={datos.cliente_telefono} onChange={cambiar} required />
        </div>
        <div>
          <label className="etiqueta" htmlFor="entrega">Entrega</label>
          <select id="entrega" name="entrega" className="campo" value={datos.entrega} onChange={cambiar}>
            <option>Retiro en el local</option>
            <option>Envío a domicilio</option>
          </select>
        </div>
        {datos.entrega === 'Envío a domicilio' && (
          <div>
            <label className="etiqueta" htmlFor="direccion">Dirección</label>
            <input id="direccion" name="direccion" className="campo" value={datos.direccion} onChange={cambiar} required />
          </div>
        )}
        <div>
          <label className="etiqueta" htmlFor="pago">Forma de pago</label>
          <select id="pago" name="pago" className="campo" value={datos.pago} onChange={cambiar}>
            <option>Transferencia</option>
            <option>Efectivo</option>
            <option>Tarjeta (link de pago)</option>
          </select>
        </div>
        <Mensaje>{error}</Mensaje>
        <button className="btn-primario w-full py-3" disabled={enviando}>{enviando ? 'Confirmando…' : 'Confirmar pedido'}</button>
        <p className="text-center text-xs text-tinta/50">Reservamos tus pares {config?.minutos_reserva || 60} minutos mientras pagás.</p>
      </form>
    </div>
  );
}
