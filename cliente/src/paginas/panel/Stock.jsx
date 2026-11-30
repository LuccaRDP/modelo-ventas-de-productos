// Stock: una tabla por producto con los colores en filas y los talles en columnas.
// Se edita el número y se guarda solo al salir de la casilla.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../api.js';
import Mensaje from '../../componentes/Mensaje.jsx';
import { TALLES } from '../../utils/formato.js';
import { COLORES } from '../../utils/colores.js';

function Casilla({ variante, alGuardar }) {
  const [valor, setValor] = useState(String(variante.stock));
  const [estado, setEstado] = useState(''); // '', 'guardando', 'ok', 'error'

  async function guardar() {
    if (valor === String(variante.stock)) return;
    setEstado('guardando');
    try {
      await api.put(`/panel/variantes/${variante.id}`, { stock: Number(valor) });
      alGuardar(variante.id, Number(valor));
      setEstado('ok');
      setTimeout(() => setEstado(''), 1200);
    } catch {
      setEstado('error');
      setValor(String(variante.stock));
    }
  }

  const color = { guardando: 'bg-arena/40', ok: 'bg-salvia/50', error: 'bg-red-100' }[estado]
    || (Number(valor) === 0 ? 'bg-red-50 text-red-700' : 'bg-white');
  return (
    <input type="number" min="0" value={valor} aria-label={`Stock talle ${variante.talle} ${variante.color}`}
      onChange={(e) => setValor(e.target.value)} onBlur={guardar} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className={`w-12 rounded border border-tinta/10 px-1 py-1 text-center text-sm outline-none focus:border-oliva ${color}`} />
  );
}

export default function Stock() {
  const [filtros, setFiltros] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');
  const elegido = filtros.get('producto') || '';

  useEffect(() => { api.get('/panel/productos').then(setProductos).catch((e) => setError(e.message)); }, []);

  function actualizarLocal(idVariante, stock) {
    setProductos((lista) => lista.map((p) => {
      const variantes = p.variantes.map((v) => (v.id === idVariante ? { ...v, stock } : v));
      return { ...p, variantes, stock_total: variantes.reduce((s, v) => s + v.stock, 0) };
    }));
  }

  const visibles = elegido ? productos.filter((p) => String(p.id) === elegido) : productos;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Stock</h1>
        <select className="campo max-w-64" value={elegido} onChange={(e) => setFiltros(e.target.value ? { producto: e.target.value } : {})} aria-label="Producto">
          <option value="">Todos los productos</option>
          {productos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>
      <p className="text-sm text-tinta/60">Cambiá el número y tocá Enter o hacé clic afuera: se guarda solo. En rojo, talles agotados.</p>
      <Mensaje>{error}</Mensaje>

      {visibles.map((p) => (
        <div key={p.id} className="tarjeta overflow-x-auto p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-semibold">{p.nombre} {!p.publicado && <span className="text-xs text-tinta/40">(oculto)</span>}</h2>
            <span className="text-sm text-tinta/60">{p.stock_total} pares</span>
          </div>
          <table className="text-sm">
            <thead>
              <tr className="text-xs text-tinta/50"><th className="pr-3 text-left">Color</th>{TALLES.map((t) => <th key={t} className="px-0.5">{t}</th>)}</tr>
            </thead>
            <tbody>
              {p.colores.map((c) => (
                <tr key={c}>
                  <td className="pr-3">
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <span className="h-3 w-3 rounded-full border border-tinta/20" style={{ background: COLORES[c]?.hex }} />{c}
                    </span>
                  </td>
                  {TALLES.map((t) => {
                    const v = p.variantes.find((x) => x.color === c && x.talle === t);
                    return <td key={t} className="px-0.5 py-0.5">{v && <Casilla variante={v} alGuardar={actualizarLocal} />}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
