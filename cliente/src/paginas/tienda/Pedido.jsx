// "Pedido recibido": número, cuenta regresiva de la reserva y botones para avisar por WhatsApp
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { api } from '../../api.js';
import { useConfig } from '../../store/config.js';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata, linkWhatsapp, mensajePedido, COLOR_ESTADO } from '../../utils/formato.js';

function reloj(segundos) {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Pedido() {
  const { numero } = useParams();
  const config = useConfig((s) => s.config);
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState('');
  const [restante, setRestante] = useState(0);

  useEffect(() => {
    api.get(`/pedidos/${numero}`)
      .then((p) => { setPedido(p); setRestante(p.segundos_reserva); })
      .catch((e) => setError(e.message));
  }, [numero]);

  // Cuenta regresiva: resta 1 segundo cada segundo
  useEffect(() => {
    if (restante <= 0) return;
    const intervalo = setInterval(() => setRestante((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(intervalo);
  }, [restante > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <Mensaje>{error}</Mensaje>;
  if (!pedido || !config) return <p className="text-tinta/50">Cargando…</p>;

  const esperando = pedido.estado === 'Esperando pago';
  const mensaje = mensajePedido(pedido);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="tarjeta p-6 text-center">
        <p className="text-sm text-tinta/60">¡Gracias, {pedido.cliente_nombre}!</p>
        <h1 className="text-3xl font-black">Pedido #{pedido.numero}</h1>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${COLOR_ESTADO[pedido.estado]}`}>{pedido.estado}</span>
          {pedido.tipo === 'Mayorista' && <span className="rounded-full bg-verde px-3 py-1 text-xs font-semibold text-white">Mayorista</span>}
          {pedido.promo === '2x1' && <span className="rounded-full bg-verde px-3 py-1 text-xs font-semibold text-white">Promo 2x1</span>}
        </div>

        {esperando && restante > 0 && (
          <div className="mt-6 rounded-2xl bg-tinta p-5 text-crema">
            <p className="text-sm text-crema/70">Tus pares están reservados por</p>
            <p className="font-mono text-5xl font-bold">{reloj(restante)}</p>
            <p className="mt-2 text-sm text-crema/70">Mandanos el pedido por WhatsApp para coordinar el pago.</p>
          </div>
        )}
        {esperando && restante === 0 && (
          <div className="mt-6"><Mensaje tipo="info">La reserva venció. Escribinos por WhatsApp y vemos si hay stock.</Mensaje></div>
        )}
        {pedido.estado === 'Cancelado' && <div className="mt-6"><Mensaje tipo="info">Este pedido fue cancelado.</Mensaje></div>}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <a href={linkWhatsapp(config.whatsapp, mensaje)} target="_blank" rel="noreferrer" className="rounded-xl bg-verde px-4 py-3 text-center font-semibold text-white hover:opacity-90">
          Enviar por WhatsApp
        </a>
        <a href={`https://ig.me/m/${config.instagram}`} target="_blank" rel="noreferrer" className="btn py-3"
          onClick={() => navigator.clipboard?.writeText(mensaje)}>
          Instagram
        </a>
        <a href={`https://m.me/${config.facebook}`} target="_blank" rel="noreferrer" className="btn py-3"
          onClick={() => navigator.clipboard?.writeText(mensaje)}>
          Facebook
        </a>
      </div>
      <p className="-mt-3 text-center text-xs text-tinta/50">En Instagram y Facebook el mensaje se copia: solo pegalo en el chat.</p>

      <div className="tarjeta p-5">
        <h2 className="mb-3 font-semibold">Detalle</h2>
        <ul className="divide-y divide-tinta/10 text-sm">
          {pedido.items.map((i) => (
            <li key={i.id} className="flex justify-between py-2">
              <span>{i.cantidad} × {i.nombre} {i.color} · T{i.talle}</span>
              <span>{plata(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        {pedido.descuento_promo > 0 && (
          <div className="flex justify-between border-t border-tinta/10 pt-2 text-sm text-verde"><span>Promo 2x1</span><span>-{plata(pedido.descuento_promo)}</span></div>
        )}
        <div className="mt-2 flex justify-between border-t border-tinta/10 pt-2 text-lg font-bold"><span>Total</span><span>{plata(pedido.total)}</span></div>
        <p className="mt-3 text-sm text-tinta/60">Pago: {pedido.pago} · {pedido.entrega}{pedido.direccion ? ` (${pedido.direccion})` : ''}</p>
      </div>
      <Link to="/catalogo" className="btn w-full">Seguir comprando</Link>
    </div>
  );
}
