import { Link } from 'react-router';
import Zapatilla from './Zapatilla.jsx';
import { plata } from '../utils/formato.js';
import { useConfig } from '../store/config.js';
import { COLORES } from '../utils/colores.js';

export default function TarjetaProducto({ producto }) {
  const config = useConfig((s) => s.config);
  const agotado = producto.stock_total === 0;
  return (
    <Link to={`/producto/${producto.id}`} className="tarjeta group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-crema to-salvia/30 p-4">
        <Zapatilla color={producto.colores[0]} tipo={producto.tipo} className="w-full transition group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {producto.descuento > 0 && <span className="rounded-full bg-tinta px-2 py-0.5 text-xs font-bold text-crema">-{producto.descuento}%</span>}
          {config?.promo_2x1 && !agotado && <span className="rounded-full bg-verde px-2 py-0.5 text-xs font-bold text-white">2x1</span>}
          {agotado && <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-xs font-semibold">Sin stock</span>}
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-tinta/50">{producto.categoria}</p>
        <h3 className="font-semibold">{producto.nombre}</h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-bold">{plata(producto.precio_final)}</span>
          {producto.descuento > 0 && <span className="text-sm text-tinta/40 line-through">{plata(producto.precio_venta)}</span>}
        </div>
        {config?.mayorista_activo && (
          <p className="mt-1 text-xs text-verde">Mayorista {plata(producto.precio_mayorista)} · desde {config.minimo_mayorista} pares</p>
        )}
        <div className="mt-3 flex gap-1">
          {producto.colores.map((c) => (
            <span key={c} title={c} className="h-3 w-3 rounded-full border border-tinta/20" style={{ background: COLORES[c]?.hex }} />
          ))}
        </div>
      </div>
    </Link>
  );
}
