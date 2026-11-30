// Estructura de la tienda: barra de avisos, menú, contenido y pie
import { useEffect } from 'react';
import { Outlet, Link, NavLink } from 'react-router';
import { useConfig } from '../../store/config.js';
import { useCarrito } from '../../store/carrito.js';
import Chatbot from '../../componentes/Chatbot.jsx';
import { linkWhatsapp } from '../../utils/formato.js';

export default function LayoutTienda() {
  const { config, cargar } = useConfig();
  const pares = useCarrito((s) => s.items.reduce((suma, i) => suma + i.cantidad, 0));

  useEffect(() => { cargar(); }, [cargar]);

  const avisos = [];
  if (config?.promo_2x1) avisos.push('🔥 PROMO 2x1: llevando 2 pares, el más barato es gratis. Combiná modelos, talles y colores');
  if (config?.mayorista_activo) avisos.push(`Venta mayorista desde ${config.minimo_mayorista} pares surtidos`);

  const enlace = ({ isActive }) => `text-sm font-medium ${isActive ? 'text-oliva' : 'text-tinta/70 hover:text-tinta'}`;

  return (
    <div className="flex min-h-screen flex-col">
      {avisos.length > 0 && (
        <div className={`px-4 py-2 text-center text-xs font-semibold ${config.promo_2x1 ? 'bg-verde text-white' : 'bg-tinta text-crema'}`}>
          {avisos.join('  ·  ')}
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-tinta/10 bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-2xl font-black tracking-tight">
            {config?.nombre_tienda || 'OMEGA'}<span className="text-oliva">Ω</span>
          </Link>
          <nav className="flex items-center gap-5">
            <NavLink to="/" end className={enlace}>Inicio</NavLink>
            <NavLink to="/catalogo" className={enlace}>Catálogo</NavLink>
            <NavLink to="/catalogo?ofertas=1" className={() => 'text-sm font-medium text-tinta/70 hover:text-tinta'}>Ofertas</NavLink>
            <Link to="/carrito" className="relative rounded-full bg-tinta px-4 py-2 text-sm font-semibold text-crema">
              Carrito
              {pares > 0 && (
                <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-verde px-1 text-xs">{pares}</span>
              )}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="bg-tinta text-crema">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="text-xl font-black">{config?.nombre_tienda}<span className="text-salvia">Ω</span></p>
            <p className="mt-2 text-sm text-crema/60">Zapatillas urbanas, deportivas y botitas. Talles 35 al 45.</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold">Contacto</p>
            {config && (
              <ul className="space-y-1 text-crema/70">
                <li><a className="hover:text-white" href={linkWhatsapp(config.whatsapp, 'Hola! Tengo una consulta')} target="_blank" rel="noreferrer">WhatsApp</a></li>
                <li><a className="hover:text-white" href={`https://instagram.com/${config.instagram}`} target="_blank" rel="noreferrer">Instagram @{config.instagram}</a></li>
                <li><a className="hover:text-white" href={`https://facebook.com/${config.facebook}`} target="_blank" rel="noreferrer">Facebook</a></li>
              </ul>
            )}
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold">Comprá fácil</p>
            <p className="text-crema/60">Elegí tus pares, confirmá el pedido y te reservamos el stock mientras pagás.</p>
            <Link to="/panel" className="mt-3 inline-block text-xs text-crema/40 hover:text-crema">Acceso vendedor</Link>
          </div>
        </div>
      </footer>
      <Chatbot />
    </div>
  );
}
