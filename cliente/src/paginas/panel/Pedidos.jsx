// Pedidos: filtrar por estado y tipo, ver el detalle, cambiar el estado y extender la reserva
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../api.js';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata, fecha, linkWhatsapp, ESTADOS, COLOR_ESTADO } from '../../utils/formato.js';

function minutos(segundos) {
  if (segundos <= 0) return 'vencida';
  const m = Math.ceil(segundos / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

function FilaPedido({ pedido, alCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const pares = pedido.items.reduce((s, i) => s + i.cantidad, 0);
  const ganancia = pedido.total - pedido.items.reduce((s, i) => s + i.costo * i.cantidad, 0);

  async function cambiarEstado(estado) {
    if (estado === 'Cancelado' && !confirm(`¿Cancelar el pedido #${pedido.numero}? El stock vuelve a estar disponible.`)) return;
    try {
      alCambiar(await api.put(`/panel/pedidos/${pedido.numero}/estado`, { estado }));
      setError('');
    } catch (e) { setError(e.message); }
  }

  async function extender() {
    try { alCambiar(await api.post(`/panel/pedidos/${pedido.numero}/extender`, { minutos: 60 })); } catch (e) { setError(e.message); }
  }

  const avisoCliente = `Hola ${pedido.cliente_nombre}! Te escribimos por tu pedido #${pedido.numero} (${plata(pedido.total)}). Estado: ${pedido.estado}.`;

  return (
    <>
      <tr className="cursor-pointer hover:bg-crema/60" onClick={() => setAbierto(!abierto)}>
        <td className="p-3 font-semibold">#{pedido.numero}</td>
        <td>{fecha(pedido.creado)}</td>
        <td>
          {pedido.cliente_nombre}
          <div className="mt-0.5 flex gap-1">
            {pedido.tipo === 'Mayorista' && <span className="rounded bg-verde px-1.5 text-[10px] font-bold text-white">MAYORISTA</span>}
            {pedido.promo === '2x1' && <span className="rounded bg-oliva px-1.5 text-[10px] font-bold text-white">2x1</span>}
          </div>
        </td>
        <td>{pares}</td>
        <td className="font-semibold">{plata(pedido.total)}</td>
        <td>
          <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${COLOR_ESTADO[pedido.estado]}`}>{pedido.estado}</span>
          {pedido.estado === 'Esperando pago' && <p className="mt-0.5 text-xs text-tinta/50">Reserva: {minutos(pedido.segundos_reserva)}</p>}
        </td>
        <td className="pr-3 text-right text-tinta/40">{abierto ? '▲' : '▼'}</td>
      </tr>
      {abierto && (
        <tr className="bg-crema/50">
          <td colSpan="7" className="p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1 text-sm">
                {pedido.items.map((i) => (
                  <p key={i.id}>{i.cantidad} × {i.nombre} {i.color} T{i.talle} — {plata(i.precio * i.cantidad)}</p>
                ))}
                {pedido.descuento_promo > 0 && <p className="text-verde">Promo 2x1: -{plata(pedido.descuento_promo)}</p>}
                <p className="pt-2 text-tinta/60">Tel: {pedido.cliente_telefono} · {pedido.pago} · {pedido.entrega}{pedido.direccion ? ` (${pedido.direccion})` : ''}</p>
                <p className="text-verde">Ganancia: {plata(ganancia)}</p>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="etiqueta">Cambiar estado</p>
                  <div className="flex flex-wrap gap-1">
                    {ESTADOS.map((e) => (
                      <button key={e} disabled={pedido.estado === e || pedido.estado === 'Cancelado'} onClick={() => cambiarEstado(e)}
                        className={`rounded-full border px-3 py-1 text-xs ${pedido.estado === e ? 'border-tinta bg-tinta text-crema' : 'border-tinta/20 bg-white hover:border-tinta disabled:opacity-40'}`}>
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className="btn" href={linkWhatsapp(pedido.cliente_telefono.startsWith('54') ? pedido.cliente_telefono : '549' + pedido.cliente_telefono, avisoCliente)} target="_blank" rel="noreferrer">
                    WhatsApp al cliente
                  </a>
                  {pedido.estado === 'Esperando pago' && <button className="btn" onClick={extender}>+1 hora de reserva</button>}
                </div>
                <Mensaje>{error}</Mensaje>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function Pedidos() {
  const [filtros, setFiltros] = useSearchParams();
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState('');
  const estado = filtros.get('estado') || '';
  const tipo = filtros.get('tipo') || '';

  useEffect(() => {
    const cargar = () => api.get('/panel/pedidos').then(setPedidos).catch((e) => setError(e.message));
    cargar();
    const intervalo = setInterval(cargar, 30000); // se actualiza solo cada 30 segundos
    return () => clearInterval(intervalo);
  }, []);

  function filtrar(clave, valor) {
    const nuevos = new URLSearchParams(filtros);
    if (valor) nuevos.set(clave, valor); else nuevos.delete(clave);
    setFiltros(nuevos);
  }

  const visibles = pedidos.filter((p) => (!estado || p.estado === estado) && (!tipo || p.tipo === tipo || (tipo === '2x1' && p.promo === '2x1')));
  const reemplazar = (nuevo) => setPedidos((lista) => lista.map((p) => (p.numero === nuevo.numero ? nuevo : p)));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pedidos</h1>
      <div className="flex flex-wrap gap-2">
        {['', ...ESTADOS].map((e) => (
          <button key={e || 'todos'} onClick={() => filtrar('estado', e)}
            className={`rounded-full border px-3 py-1 text-sm ${estado === e ? 'border-tinta bg-tinta text-crema' : 'border-tinta/20 bg-white'}`}>
            {e || 'Todos'} <span className="opacity-60">{e ? pedidos.filter((p) => p.estado === e).length : pedidos.length}</span>
          </button>
        ))}
        <select className="campo ml-auto max-w-40" value={tipo} onChange={(e) => filtrar('tipo', e.target.value)} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          <option value="Minorista">Minorista</option>
          <option value="Mayorista">Mayorista</option>
          <option value="2x1">Promo 2x1</option>
        </select>
      </div>
      <Mensaje>{error}</Mensaje>
      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-tinta/10 text-left text-xs uppercase text-tinta/50">
            <tr><th className="p-3">N°</th><th>Fecha</th><th>Cliente</th><th>Pares</th><th>Total</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody className="divide-y divide-tinta/5">
            {visibles.map((p) => <FilaPedido key={p.numero} pedido={p} alCambiar={reemplazar} />)}
          </tbody>
        </table>
        {visibles.length === 0 && <p className="p-8 text-center text-tinta/50">No hay pedidos con ese filtro.</p>}
      </div>
    </div>
  );
}
