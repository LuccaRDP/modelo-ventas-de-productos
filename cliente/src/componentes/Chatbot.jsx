// Burbuja de chat con el asistente de IA (abajo a la derecha de la tienda)
import { useState, useRef, useEffect } from 'react';
import { api } from '../api.js';
import { useConfig } from '../store/config.js';
import { linkWhatsapp } from '../utils/formato.js';

const SUGERENCIAS = ['¿Qué tienen en talle 42?', '¿Cómo funciona el mayorista?', '¿Hay promo 2x1?'];

export default function Chatbot() {
  const config = useConfig((s) => s.config);
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([
    { role: 'assistant', content: '¡Hola! 👋 Soy el asistente de la tienda. Preguntame por modelos, talles, precios o tu pedido.' },
  ]);
  const [texto, setTexto] = useState('');
  const [cargando, setCargando] = useState(false);
  const fin = useRef(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, abierto]);

  async function enviar(contenido) {
    const pregunta = contenido.trim();
    if (!pregunta || cargando) return;
    const nuevos = [...mensajes, { role: 'user', content: pregunta }];
    setMensajes(nuevos);
    setTexto('');
    setCargando(true);
    try {
      // El primer mensaje (saludo) no se manda: lo escribimos nosotros, no la IA
      const { respuesta } = await api.post('/chat', { mensajes: nuevos.slice(1) });
      setMensajes([...nuevos, { role: 'assistant', content: respuesta }]);
    } catch (e) {
      setMensajes([...nuevos, { role: 'assistant', content: e.message, error: true }]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {abierto && (
        <div className="mb-3 flex h-[28rem] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-tinta/10 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-tinta px-4 py-3 text-crema">
            <div>
              <p className="font-semibold">Asistente {config?.nombre_tienda}</p>
              <p className="text-xs text-salvia">Responde al instante</p>
            </div>
            <button onClick={() => setAbierto(false)} className="text-2xl leading-none" aria-label="Cerrar chat">×</button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-crema/50 p-3">
            {mensajes.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
                <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                  m.role === 'user' ? 'bg-oliva text-white' : m.error ? 'bg-arena/50' : 'bg-white shadow-sm'}`}>
                  {m.content}
                </p>
              </div>
            ))}
            {cargando && <p className="text-sm text-tinta/50">Escribiendo…</p>}
            {mensajes.length === 1 && (
              <div className="flex flex-wrap gap-1 pt-2">
                {SUGERENCIAS.map((s) => (
                  <button key={s} onClick={() => enviar(s)} className="rounded-full border border-oliva/40 bg-white px-3 py-1 text-xs text-oliva hover:bg-oliva/10">{s}</button>
                ))}
              </div>
            )}
            <div ref={fin} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }} className="flex gap-2 border-t border-tinta/10 p-2">
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribí tu consulta…" className="campo" maxLength={500} />
            <button className="btn-primario" disabled={cargando || !texto.trim()}>Enviar</button>
          </form>
          {config && (
            <a href={linkWhatsapp(config.whatsapp, 'Hola! Tengo una consulta')} target="_blank" rel="noreferrer"
              className="border-t border-tinta/10 py-2 text-center text-xs text-verde hover:underline">
              Prefiero hablar con una persona por WhatsApp
            </a>
          )}
        </div>
      )}
      <button onClick={() => setAbierto(!abierto)} aria-label="Abrir chat"
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-tinta text-2xl text-crema shadow-xl transition hover:bg-oliva">
        {abierto ? '×' : '💬'}
      </button>
    </div>
  );
}
