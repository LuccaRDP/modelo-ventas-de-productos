import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { useConfig } from '../../store/config.js';
import Zapatilla from '../../componentes/Zapatilla.jsx';
import TarjetaProducto from '../../componentes/TarjetaProducto.jsx';
import Mensaje from '../../componentes/Mensaje.jsx';
import { CATEGORIAS } from '../../utils/formato.js';

export default function Inicio() {
  const config = useConfig((s) => s.config);
  const [destacados, setDestacados] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/productos?destacados=1').then(setDestacados).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-12">
      {/* Portada */}
      <section className="grid items-center gap-8 overflow-hidden rounded-3xl bg-tinta p-8 text-crema md:grid-cols-2 md:p-12">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-salvia">Nueva temporada</p>
          <h1 className="mt-2 text-4xl font-black leading-tight md:text-5xl">Caminá con estilo.<br />Pagá menos.</h1>
          <p className="mt-4 text-crema/70">Urbanas, deportivas y botitas en talles del 35 al 45.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/catalogo" className="rounded-lg bg-crema px-5 py-3 font-semibold text-tinta hover:bg-salvia">Ver catálogo</Link>
            <Link to="/catalogo?ofertas=1" className="rounded-lg border border-crema/30 px-5 py-3 font-semibold hover:bg-crema/10">Ofertas</Link>
          </div>
        </div>
        <Zapatilla color="Oliva" className="w-full drop-shadow-2xl" />
      </section>

      {/* Beneficios activos */}
      <section className="grid gap-4 sm:grid-cols-3">
        {config?.promo_2x1 && (
          <div className="tarjeta border-verde bg-verde p-5 text-white">
            <p className="text-3xl font-black">2x1</p>
            <p className="mt-1 text-sm">Llevá 2 pares y el más barato es gratis. Combiná cualquier modelo, talle y color.</p>
          </div>
        )}
        {config?.mayorista_activo && (
          <div className="tarjeta p-5">
            <p className="text-lg font-bold text-verde">Venta mayorista</p>
            <p className="mt-1 text-sm text-tinta/70">Desde {config.minimo_mayorista} pares surtidos, el precio por par baja automáticamente.</p>
          </div>
        )}
        <div className="tarjeta p-5">
          <p className="text-lg font-bold">Reserva de stock</p>
          <p className="mt-1 text-sm text-tinta/70">Al confirmar, guardamos tus pares {config?.minutos_reserva || 60} minutos mientras pagás.</p>
        </div>
      </section>

      {/* Categorías */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Categorías</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {CATEGORIAS.map((c, i) => (
            <Link key={c} to={`/catalogo?categoria=${c}`} className="tarjeta flex items-center gap-4 p-4 transition hover:border-oliva">
              <Zapatilla color={['Negro', 'Azul', 'Marron'][i]} tipo={c === 'Botitas' ? 'alta' : 'baja'} className="w-24" />
              <span className="text-lg font-semibold">{c}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Destacados */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Destacados</h2>
          <Link to="/catalogo" className="text-sm font-semibold text-oliva hover:underline">Ver todo →</Link>
        </div>
        <Mensaje>{error}</Mensaje>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {destacados.map((p) => <TarjetaProducto key={p.id} producto={p} />)}
        </div>
      </section>
    </div>
  );
}
