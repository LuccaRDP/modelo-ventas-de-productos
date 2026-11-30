// Catálogo con filtros. Los filtros se guardan en la URL (?categoria=Urbanas&talle=42)
// así se puede compartir el link con los filtros puestos.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../api.js';
import TarjetaProducto from '../../componentes/TarjetaProducto.jsx';
import Mensaje from '../../componentes/Mensaje.jsx';
import { CATEGORIAS, TALLES } from '../../utils/formato.js';
import { NOMBRES_COLORES, COLORES } from '../../utils/colores.js';

export default function Catalogo() {
  const [filtros, setFiltros] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [buscar, setBuscar] = useState(filtros.get('buscar') || '');

  // Cada vez que cambian los filtros de la URL, se piden los productos de nuevo
  useEffect(() => {
    setCargando(true);
    api.get('/productos?' + filtros.toString())
      .then((datos) => { setProductos(datos); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [filtros]);

  // Espera medio segundo después de escribir antes de buscar
  useEffect(() => {
    const espera = setTimeout(() => cambiar('buscar', buscar.trim()), 400);
    return () => clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscar]);

  function cambiar(clave, valor) {
    const nuevos = new URLSearchParams(filtros);
    if (valor) nuevos.set(clave, valor); else nuevos.delete(clave);
    if (nuevos.toString() !== filtros.toString()) setFiltros(nuevos, { replace: true });
  }

  const hayFiltros = ['categoria', 'talle', 'color', 'ofertas', 'buscar'].some((k) => filtros.get(k));

  return (
    <div className="grid gap-8 md:grid-cols-[15rem_1fr]">
      <aside className="space-y-5">
        <div>
          <label className="etiqueta" htmlFor="buscar">Buscar</label>
          <input id="buscar" className="campo" placeholder="Nombre del modelo" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <div>
          <p className="etiqueta">Categoría</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((c) => (
              <button key={c} onClick={() => cambiar('categoria', filtros.get('categoria') === c ? '' : c)}
                className={`rounded-full border px-3 py-1 text-sm ${filtros.get('categoria') === c ? 'border-tinta bg-tinta text-crema' : 'border-tinta/20 bg-white'}`}>{c}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="etiqueta">Talle</p>
          <div className="grid grid-cols-4 gap-1">
            {TALLES.map((t) => (
              <button key={t} onClick={() => cambiar('talle', filtros.get('talle') === String(t) ? '' : String(t))}
                className={`rounded-md border py-1 text-sm ${filtros.get('talle') === String(t) ? 'border-tinta bg-tinta text-crema' : 'border-tinta/20 bg-white'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="etiqueta">Color</p>
          <div className="flex flex-wrap gap-2">
            {NOMBRES_COLORES.map((c) => (
              <button key={c} title={c} aria-label={c} onClick={() => cambiar('color', filtros.get('color') === c ? '' : c)}
                className={`h-8 w-8 rounded-full border-2 ${filtros.get('color') === c ? 'border-oliva ring-2 ring-oliva/30' : 'border-tinta/15'}`}
                style={{ background: COLORES[c].hex }} />
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={filtros.get('ofertas') === '1'} onChange={(e) => cambiar('ofertas', e.target.checked ? '1' : '')} className="accent-oliva" />
          Solo ofertas
        </label>
        {hayFiltros && (
          <button className="btn w-full" onClick={() => { setBuscar(''); setFiltros({}, { replace: true }); }}>Limpiar filtros</button>
        )}
      </aside>

      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">
            {filtros.get('ofertas') ? 'Ofertas' : filtros.get('categoria') || 'Catálogo'}
            <span className="ml-2 text-base font-normal text-tinta/50">{productos.length} modelos</span>
          </h1>
          <select className="campo max-w-44" value={filtros.get('orden') || ''} onChange={(e) => cambiar('orden', e.target.value)} aria-label="Ordenar">
            <option value="">Destacados</option>
            <option value="menor">Menor precio</option>
            <option value="mayor">Mayor precio</option>
            <option value="nombre">Nombre A-Z</option>
          </select>
        </div>
        <Mensaje>{error}</Mensaje>
        {!cargando && !error && productos.length === 0 && (
          <div className="tarjeta p-10 text-center text-tinta/60">No encontramos modelos con esos filtros.</div>
        )}
        <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${cargando ? 'opacity-50' : ''}`}>
          {productos.map((p) => <TarjetaProducto key={p.id} producto={p} />)}
        </div>
      </section>
    </div>
  );
}
