// Cartel para mostrar errores o avisos
export default function Mensaje({ tipo = 'error', children }) {
  if (!children) return null;
  const estilos = {
    error: 'border-red-200 bg-red-50 text-red-800',
    ok: 'border-salvia bg-salvia/20 text-verde',
    info: 'border-arena bg-arena/30 text-tinta',
  };
  return <div className={`rounded-lg border px-4 py-3 text-sm ${estilos[tipo]}`}>{children}</div>;
}
