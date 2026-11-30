// Estructura del panel: menú lateral + contenido. Si no hay sesión, manda al login.
import { Navigate, NavLink, Outlet, Link } from 'react-router';
import { useSesion } from '../../store/sesion.js';
import { api } from '../../api.js';

const MENU = [
  { a: '/panel', texto: 'Resumen', fin: true },
  { a: '/panel/pedidos', texto: 'Pedidos' },
  { a: '/panel/productos', texto: 'Productos y precios' },
  { a: '/panel/stock', texto: 'Stock' },
  { a: '/panel/configuracion', texto: 'Configuración' },
];

export default function LayoutPanel() {
  const { token, salir } = useSesion();
  if (!token) return <Navigate to="/panel/login" replace />;

  async function cerrarSesion() {
    await api.post('/panel/logout').catch(() => {});
    salir();
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      <aside className="flex flex-col bg-tinta p-4 text-crema md:min-h-screen">
        <p className="mb-6 px-2 text-xl font-black">OMEGA<span className="text-salvia">Ω</span> <span className="text-xs font-normal text-crema/50">panel</span></p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {MENU.map((m) => (
            <NavLink key={m.a} to={m.a} end={m.fin}
              className={({ isActive }) => `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-oliva font-semibold' : 'text-crema/70 hover:bg-crema/10'}`}>
              {m.texto}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-1 pt-6 text-sm">
          <Link to="/" target="_blank" className="block rounded-lg px-3 py-2 text-crema/70 hover:bg-crema/10">Ver tienda ↗</Link>
          <button onClick={cerrarSesion} className="w-full rounded-lg px-3 py-2 text-left text-crema/70 hover:bg-crema/10">Cerrar sesión</button>
        </div>
      </aside>
      <main className="p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
