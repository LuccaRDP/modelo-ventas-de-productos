// Productos y precios: lista, crear, editar, publicar/ocultar y borrar
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Zapatilla from '../../componentes/Zapatilla.jsx';
import Mensaje from '../../componentes/Mensaje.jsx';
import { plata, CATEGORIAS } from '../../utils/formato.js';
import { NOMBRES_COLORES, COLORES } from '../../utils/colores.js';

const NUEVO = {
  nombre: '', categoria: 'Urbanas', tipo: 'baja', descripcion: '', precio_costo: '', precio_venta: '',
  descuento: 0, precio_mayorista: '', destacado: false, publicado: true, colores: ['Negro'],
};

function Formulario({ inicial, alGuardar, alCancelar }) {
  const [p, setP] = useState(inicial);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const venta = Number(p.precio_venta) || 0;
  const costo = Number(p.precio_costo) || 0;
  const final = Math.round(venta * (1 - (Number(p.descuento) || 0) / 100));
  const mayorista = Number(p.precio_mayorista) || Math.round((venta * 0.75) / 100) * 100;
  const ganancia = (precio) => (precio && costo ? `${plata(precio - costo)} (${Math.round(((precio - costo) / precio) * 100)}%)` : '—');

  const cambiar = (campo, valor) => setP({ ...p, [campo]: valor });
  const alternarColor = (c) => cambiar('colores', p.colores.includes(c) ? p.colores.filter((x) => x !== c) : [...p.colores, c]);

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (p.id) await api.put(`/panel/productos/${p.id}`, p);
      else await api.post('/panel/productos', p);
      alGuardar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="tarjeta grid gap-6 p-5 lg:grid-cols-[1fr_16rem]">
      <div className="grid gap-4 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">{p.id ? `Editar ${inicial.nombre}` : 'Nuevo producto'}</h2>
        <div className="sm:col-span-2">
          <label className="etiqueta" htmlFor="p-nombre">Nombre</label>
          <input id="p-nombre" className="campo" value={p.nombre} onChange={(e) => cambiar('nombre', e.target.value)} required />
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-categoria">Categoría</label>
          <select id="p-categoria" className="campo" value={p.categoria} onChange={(e) => cambiar('categoria', e.target.value)}>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-tipo">Forma</label>
          <select id="p-tipo" className="campo" value={p.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
            <option value="baja">Zapatilla baja</option>
            <option value="alta">Botita / caña alta</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="etiqueta" htmlFor="p-desc">Descripción</label>
          <textarea id="p-desc" rows="2" className="campo" value={p.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-costo">Costo por par</label>
          <input id="p-costo" type="number" min="1" className="campo" value={p.precio_costo} onChange={(e) => cambiar('precio_costo', e.target.value)} required />
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-venta">Precio de venta</label>
          <input id="p-venta" type="number" min="1" className="campo" value={p.precio_venta} onChange={(e) => cambiar('precio_venta', e.target.value)} required />
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-desc-pct">Descuento %</label>
          <input id="p-desc-pct" type="number" min="0" max="90" className="campo" value={p.descuento} onChange={(e) => cambiar('descuento', e.target.value)} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="p-may">Precio mayorista</label>
          <input id="p-may" type="number" min="0" className="campo" placeholder={`Automático: ${plata(mayorista)}`} value={p.precio_mayorista} onChange={(e) => cambiar('precio_mayorista', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <p className="etiqueta">Colores</p>
          <div className="flex flex-wrap gap-2">
            {NOMBRES_COLORES.map((c) => (
              <button type="button" key={c} onClick={() => alternarColor(c)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${p.colores.includes(c) ? 'border-tinta bg-tinta text-crema' : 'border-tinta/20 bg-white'}`}>
                <span className="h-3 w-3 rounded-full border border-white/40" style={{ background: COLORES[c].hex }} />{c}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-tinta/50">Cada color nuevo se crea con los talles 35 al 45 en stock 0. Cargalo en la pestaña Stock.</p>
        </div>
        <div className="flex gap-6 text-sm sm:col-span-2">
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-oliva" checked={p.destacado} onChange={(e) => cambiar('destacado', e.target.checked)} /> Destacado en el inicio</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-oliva" checked={p.publicado} onChange={(e) => cambiar('publicado', e.target.checked)} /> Publicado</label>
        </div>
        <div className="sm:col-span-2"><Mensaje>{error}</Mensaje></div>
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn-primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
          <button type="button" className="btn" onClick={alCancelar}>Cancelar</button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl bg-crema p-4 text-sm">
        <Zapatilla color={p.colores[0] || 'Negro'} tipo={p.tipo} className="w-full" />
        <div className="flex justify-between"><span>Precio final</span><b>{plata(final)}</b></div>
        <div className="flex justify-between"><span>Ganancia por par</span><b className="text-verde">{ganancia(final)}</b></div>
        <div className="flex justify-between"><span>Mayorista</span><b>{plata(Math.min(mayorista, final))}</b></div>
        <div className="flex justify-between"><span>Ganancia mayorista</span><b className="text-verde">{ganancia(Math.min(mayorista, final))}</b></div>
      </div>
    </form>
  );
}

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');

  const cargar = () => api.get('/panel/productos').then(setProductos).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  async function publicar(p) {
    setProductos(productos.map((x) => (x.id === p.id ? { ...x, publicado: !p.publicado } : x))); // se ve al instante
    await api.patch(`/panel/productos/${p.id}/publicado`, { publicado: !p.publicado }).catch((e) => { setError(e.message); cargar(); });
  }

  async function borrar(p) {
    if (!confirm(`¿Borrar ${p.nombre}? Se pierde su stock. Los pedidos viejos se mantienen.`)) return;
    await api.delete(`/panel/productos/${p.id}`).then(cargar).catch((e) => setError(e.message));
  }

  function editar(p) {
    setEditando({ ...p, precio_mayorista: p.precio_mayorista_cargado });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Productos y precios</h1>
        {!editando && <button className="btn-primario" onClick={() => setEditando(NUEVO)}>+ Nuevo producto</button>}
      </div>
      <Mensaje>{error}</Mensaje>
      {editando && <Formulario key={editando.id || 'nuevo'} inicial={editando} alCancelar={() => setEditando(null)} alGuardar={() => { setEditando(null); cargar(); }} />}

      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-tinta/10 text-left text-xs uppercase text-tinta/50">
            <tr><th className="p-3">Modelo</th><th>Costo</th><th>Venta</th><th>Final</th><th>Mayorista</th><th>Stock</th><th>Publicado</th><th></th></tr>
          </thead>
          <tbody className="divide-y divide-tinta/5">
            {productos.map((p) => (
              <tr key={p.id} className={p.publicado ? '' : 'text-tinta/40'}>
                <td className="flex items-center gap-3 p-3">
                  <Zapatilla color={p.colores[0]} tipo={p.tipo} className="w-14" />
                  <div>
                    <p className="font-semibold">{p.nombre} {p.destacado && <span className="text-oliva">★</span>}</p>
                    <p className="text-xs text-tinta/50">{p.categoria} · {p.colores.length} colores</p>
                  </div>
                </td>
                <td>{plata(p.precio_costo)}</td>
                <td>{plata(p.precio_venta)}</td>
                <td className="font-semibold">{plata(p.precio_final)} {p.descuento > 0 && <span className="text-xs text-oliva">-{p.descuento}%</span>}</td>
                <td className="text-verde">{plata(p.precio_mayorista)}</td>
                <td className={p.stock_total < 20 ? 'font-semibold text-red-700' : ''}>{p.stock_total}</td>
                <td>
                  <button onClick={() => publicar(p)} role="switch" aria-checked={p.publicado} aria-label={`Publicar ${p.nombre}`}
                    className={`relative h-6 w-11 rounded-full transition ${p.publicado ? 'bg-oliva' : 'bg-tinta/20'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${p.publicado ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </td>
                <td className="whitespace-nowrap pr-3 text-right">
                  <button className="btn px-3 py-1" onClick={() => editar(p)}>Editar</button>
                  <button className="ml-1 px-2 py-1 text-tinta/40 hover:text-red-700" onClick={() => borrar(p)} aria-label={`Borrar ${p.nombre}`}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
