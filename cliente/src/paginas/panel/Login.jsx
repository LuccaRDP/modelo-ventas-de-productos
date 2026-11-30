import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { api } from '../../api.js';
import { useSesion } from '../../store/sesion.js';
import Mensaje from '../../componentes/Mensaje.jsx';

export default function Login() {
  const navegar = useNavigate();
  const entrar = useSesion((s) => s.entrar);
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  async function ingresar(e) {
    e.preventDefault();
    try {
      const { token } = await api.post('/panel/login', { usuario, clave });
      entrar(token);
      navegar('/panel');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-tinta p-4">
      <form onSubmit={ingresar} className="w-full max-w-sm space-y-4 rounded-2xl bg-crema p-8">
        <div>
          <p className="text-2xl font-black">OMEGA<span className="text-oliva">Ω</span></p>
          <p className="text-sm text-tinta/60">Panel del vendedor</p>
        </div>
        <div>
          <label className="etiqueta" htmlFor="usuario">Usuario</label>
          <input id="usuario" className="campo" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoFocus />
        </div>
        <div>
          <label className="etiqueta" htmlFor="clave">Contraseña</label>
          <input id="clave" type="password" className="campo" value={clave} onChange={(e) => setClave(e.target.value)} />
        </div>
        <Mensaje>{error}</Mensaje>
        <button className="btn-primario w-full py-3">Ingresar</button>
        <Link to="/" className="block text-center text-sm text-tinta/50 hover:text-tinta">← Volver a la tienda</Link>
      </form>
    </div>
  );
}
