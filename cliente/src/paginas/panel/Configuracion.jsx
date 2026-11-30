// Configuración de la tienda: promo 2x1, mayorista, contacto y reserva
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useConfig } from '../../store/config.js';
import Mensaje from '../../componentes/Mensaje.jsx';

function Interruptor({ activo, alCambiar, etiqueta }) {
  return (
    <button type="button" role="switch" aria-checked={activo} aria-label={etiqueta} onClick={() => alCambiar(!activo)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${activo ? 'bg-verde' : 'bg-tinta/20'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${activo ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

export default function Configuracion() {
  const actualizarTienda = useConfig((s) => s.actualizar);
  const [config, setConfig] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  useEffect(() => { api.get('/panel/config').then(setConfig).catch((e) => setAviso({ tipo: 'error', texto: e.message })); }, []);

  async function guardar(cambios, texto = 'Guardado') {
    try {
      const nueva = await api.put('/panel/config', cambios);
      setConfig(nueva);
      actualizarTienda(nueva);
      setAviso({ tipo: 'ok', texto });
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message });
    }
  }

  if (!config) return <Mensaje tipo={aviso.tipo || 'info'}>{aviso.texto || 'Cargando…'}</Mensaje>;
  const cambiar = (e) => setConfig({ ...config, [e.target.name]: e.target.value });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Configuración</h1>
      <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>

      {/* Los interruptores se guardan solos al tocarlos */}
      <div className={`tarjeta flex items-start gap-4 p-5 ${config.promo_2x1 ? 'border-verde bg-salvia/15' : ''}`}>
        <Interruptor etiqueta="Promo 2x1" activo={config.promo_2x1}
          alCambiar={(v) => guardar({ promo_2x1: v }, v ? 'Promo 2x1 ACTIVADA: ya se ve en la tienda' : 'Promo 2x1 desactivada')} />
        <div>
          <p className="font-semibold">Promo 2x1</p>
          <p className="text-sm text-tinta/60">Llevando 2 pares (cualquier modelo, talle y color), el más barato es gratis. Activala en fechas de promo y desactivala cuando termine.</p>
        </div>
      </div>

      <div className="tarjeta space-y-4 p-5">
        <div className="flex items-start gap-4">
          <Interruptor etiqueta="Venta mayorista" activo={config.mayorista_activo}
            alCambiar={(v) => guardar({ mayorista_activo: v }, v ? 'Venta mayorista activada' : 'Venta mayorista desactivada')} />
          <div>
            <p className="font-semibold">Venta mayorista</p>
            <p className="text-sm text-tinta/60">Desde la cantidad mínima de pares (pueden ser modelos surtidos) se cobra el precio mayorista de cada producto. Si también hay 2x1, se aplica lo que más le conviene al cliente.</p>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); guardar({ minimo_mayorista: Number(config.minimo_mayorista) }); }} className="flex items-end gap-2 pl-16">
          <div>
            <label className="etiqueta" htmlFor="minimo">Mínimo de pares</label>
            <input id="minimo" name="minimo_mayorista" type="number" min="2" className="campo w-28" value={config.minimo_mayorista} onChange={cambiar} />
          </div>
          <button className="btn">Guardar</button>
        </form>
      </div>

      <form className="tarjeta grid gap-4 p-5 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault();
        const { nombre_tienda, whatsapp, instagram, facebook, minutos_reserva } = config;
        guardar({ nombre_tienda, whatsapp, instagram, facebook, minutos_reserva: Number(minutos_reserva) });
      }}>
        <h2 className="font-semibold sm:col-span-2">Datos de la tienda</h2>
        <div>
          <label className="etiqueta" htmlFor="nombre_tienda">Nombre</label>
          <input id="nombre_tienda" name="nombre_tienda" className="campo" value={config.nombre_tienda} onChange={cambiar} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="whatsapp">WhatsApp (recibe los pedidos)</label>
          <input id="whatsapp" name="whatsapp" className="campo" value={config.whatsapp} onChange={cambiar} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="instagram">Instagram (sin @)</label>
          <input id="instagram" name="instagram" className="campo" value={config.instagram} onChange={cambiar} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="facebook">Facebook</label>
          <input id="facebook" name="facebook" className="campo" value={config.facebook} onChange={cambiar} />
        </div>
        <div>
          <label className="etiqueta" htmlFor="minutos_reserva">Minutos de reserva de stock</label>
          <input id="minutos_reserva" name="minutos_reserva" type="number" min="10" className="campo" value={config.minutos_reserva} onChange={cambiar} />
        </div>
        <div className="flex items-end"><button className="btn-primario w-full">Guardar datos</button></div>
      </form>
    </div>
  );
}
