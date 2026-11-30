// Resumen del negocio: ventas y ganancia del mes, gráfico de 6 meses, más vendidos y qué reponer
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata } from '../../utils/formato.js';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function Dato({ titulo, valor, detalle, destacado }) {
  return (
    <div className={`tarjeta p-5 ${destacado ? 'border-arena bg-arena/30' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-tinta/50">{titulo}</p>
      <p className="mt-1 text-2xl font-bold">{valor}</p>
      {detalle && <p className="text-xs text-tinta/50">{detalle}</p>}
    </div>
  );
}

export default function Resumen() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/panel/resumen').then(setDatos).catch((e) => setError(e.message)); }, []);

  if (error) return <Mensaje>{error}</Mensaje>;
  if (!datos) return <p className="text-tinta/50">Cargando…</p>;

  const maximo = Math.max(...datos.meses.map((m) => m.ventas), 1);
  const margen = datos.ventas_mes ? Math.round((datos.ganancia_mes / datos.ventas_mes) * 100) : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Resumen</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Dato titulo="Ventas del mes" valor={plata(datos.ventas_mes)} detalle={`${datos.pedidos_mes} pedidos cobrados`} />
        <Dato titulo="Ganancia del mes" valor={plata(datos.ganancia_mes)} detalle={`${margen}% de margen`} />
        <Dato titulo="Ticket promedio" valor={plata(datos.pedidos_mes ? datos.ventas_mes / datos.pedidos_mes : 0)} />
        <Link to="/panel/pedidos?estado=Esperando pago">
          <Dato titulo="Esperando pago" valor={datos.esperando_pago} detalle="Ver pedidos →" destacado={datos.esperando_pago > 0} />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="tarjeta p-5">
          <h2 className="mb-4 font-semibold">Ventas de los últimos 6 meses</h2>
          <div className="flex h-56 items-end gap-3">
            {datos.meses.map((m) => (
              <div key={m.mes} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-tinta/60">{plata(m.ventas / 1000)}k</span>
                <div className="w-full rounded-t-lg bg-oliva" style={{ height: `${(m.ventas / maximo) * 170}px` }} title={`${m.pedidos} pedidos`} />
                <span className="text-xs font-medium">{MESES[Number(m.mes.slice(5)) - 1]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="tarjeta p-5">
          <h2 className="mb-3 font-semibold">Más vendidos (90 días)</h2>
          <ol className="space-y-2 text-sm">
            {datos.mas_vendidos.map((m, i) => (
              <li key={m.nombre} className="flex justify-between">
                <span><span className="mr-2 text-tinta/40">{i + 1}.</span>{m.nombre}</span>
                <span className="font-semibold">{m.pares} pares</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="tarjeta p-5">
        <h2 className="mb-3 font-semibold">Para reponer</h2>
        {datos.reponer.length === 0 ? <p className="text-sm text-tinta/50">Todo con buen stock.</p> : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {datos.reponer.map((r) => (
              <Link key={r.id} to={`/panel/stock?producto=${r.id}`} className="rounded-lg border border-arena bg-arena/20 p-3 text-sm hover:bg-arena/40">
                <p className="font-semibold">{r.nombre}</p>
                <p className="text-tinta/60">{r.stock} pares en total · {r.agotados} talles agotados</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
