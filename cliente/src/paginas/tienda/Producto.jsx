// Página de un producto: elegir color, talle y cantidad
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { useCarrito } from '../../store/carrito.js';
import { useConfig } from '../../store/config.js';
import Zapatilla from '../../componentes/Zapatilla.jsx';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata, TALLES } from '../../utils/formato.js';
import { COLORES } from '../../utils/colores.js';

export default function Producto() {
  const { id } = useParams();
  const navegar = useNavigate();
  const config = useConfig((s) => s.config);
  const agregar = useCarrito((s) => s.agregar);
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState('');
  const [color, setColor] = useState('');
  const [talle, setTalle] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    api.get(`/productos/${id}`)
      .then((p) => { setProducto(p); setColor(p.colores[0]); })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="space-y-4"><Mensaje>{error}</Mensaje><Link to="/catalogo" className="btn">Volver al catálogo</Link></div>;
  if (!producto) return <p className="text-tinta/50">Cargando…</p>;

  const stockDe = (t) => producto.variantes.find((v) => v.color === color && v.talle === t)?.stock || 0;
  const stock = talle ? stockDe(talle) : 0;

  function elegirColor(c) {
    setColor(c);
    setTalle(null);
    setCantidad(1);
  }

  function alCarrito(irAlCarrito) {
    agregar({
      producto_id: producto.id, nombre: producto.nombre, tipo: producto.tipo, color, talle, cantidad,
      precio: producto.precio_final, precioMayorista: producto.precio_mayorista, stock,
    });
    if (irAlCarrito) navegar('/carrito');
    else { setAgregado(true); setTimeout(() => setAgregado(false), 2500); }
  }

  return (
    <div>
      <Link to="/catalogo" className="text-sm text-tinta/60 hover:text-tinta">← Catálogo</Link>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <div className="relative flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-white to-salvia/30 p-8">
          <Zapatilla color={color} tipo={producto.tipo} className="w-full" />
          {config?.promo_2x1 && <span className="absolute left-4 top-4 rounded-full bg-verde px-3 py-1 text-sm font-bold text-white">2x1</span>}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm uppercase tracking-wide text-tinta/50">{producto.categoria}</p>
            <h1 className="text-3xl font-black">{producto.nombre}</h1>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-3xl font-bold">{plata(producto.precio_final)}</span>
              {producto.descuento > 0 && (
                <>
                  <span className="text-lg text-tinta/40 line-through">{plata(producto.precio_venta)}</span>
                  <span className="rounded-full bg-tinta px-2 py-0.5 text-xs font-bold text-crema">-{producto.descuento}%</span>
                </>
              )}
            </div>
            <p className="mt-3 text-tinta/70">{producto.descripcion}</p>
          </div>

          <div>
            <p className="etiqueta">Color: <span className="normal-case text-tinta">{color}</span></p>
            <div className="flex gap-2">
              {producto.colores.map((c) => (
                <button key={c} title={c} aria-label={c} onClick={() => elegirColor(c)}
                  className={`h-10 w-10 rounded-full border-2 ${color === c ? 'border-oliva ring-2 ring-oliva/30' : 'border-tinta/15'}`}
                  style={{ background: COLORES[c].hex }} />
              ))}
            </div>
          </div>

          <div>
            <p className="etiqueta">Talle</p>
            <div className="grid grid-cols-6 gap-2">
              {TALLES.map((t) => {
                const hay = stockDe(t);
                return (
                  <button key={t} disabled={!hay} onClick={() => { setTalle(t); setCantidad(1); }}
                    className={`rounded-lg border py-2 text-sm font-medium ${talle === t ? 'border-tinta bg-tinta text-crema'
                      : hay ? 'border-tinta/20 bg-white hover:border-tinta' : 'border-tinta/10 text-tinta/25 line-through'}`}>
                    {t}
                  </button>
                );
              })}
            </div>
            {talle && <p className="mt-2 text-xs text-tinta/60">{stock <= 3 ? `¡Quedan solo ${stock}!` : `${stock} disponibles`}</p>}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-tinta/20 bg-white">
              <button className="px-3 py-2" onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Restar">−</button>
              <span className="w-8 text-center font-semibold">{cantidad}</span>
              <button className="px-3 py-2" onClick={() => setCantidad(Math.min(stock || 1, cantidad + 1))} aria-label="Sumar">+</button>
            </div>
            <button className="btn-primario flex-1 py-3" disabled={!talle} onClick={() => alCarrito(false)}>
              {talle ? 'Agregar al carrito' : 'Elegí un talle'}
            </button>
          </div>
          {talle && <button className="btn w-full" onClick={() => alCarrito(true)}>Comprar ahora</button>}
          {agregado && <Mensaje tipo="ok">Agregado al carrito. <Link to="/carrito" className="font-semibold underline">Ver carrito</Link></Mensaje>}

          {config?.promo_2x1 && (
            <div className="rounded-xl bg-verde p-4 text-sm text-white">
              <p className="font-bold">Promo 2x1 activa</p>
              <p>Sumá otro par (de este u otro modelo, cualquier talle y color) y el más barato te sale gratis.</p>
            </div>
          )}
          {config?.mayorista_activo && (
            <div className="rounded-xl border border-salvia bg-salvia/15 p-4 text-sm">
              <p className="font-bold text-verde">Precio mayorista: {plata(producto.precio_mayorista)} por par</p>
              <p className="text-tinta/70">Llevando {config.minimo_mayorista} pares o más (podés combinar modelos, talles y colores).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
