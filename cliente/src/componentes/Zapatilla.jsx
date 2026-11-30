// Dibujo de la zapatilla en SVG. Cambia de color y de forma (baja o alta) según las props.
// Cuando tengan fotos reales, se reemplaza este componente por una etiqueta <img>.
import { COLORES } from '../utils/colores.js';

const CORDONES = {
  baja: [[118, 44], [128, 48], [138, 53], [148, 58], [158, 62]],
  alta: [[104, 46], [114, 49], [124, 52], [134, 56], [144, 60], [154, 64]],
};

export default function Zapatilla({ color = 'Negro', tipo = 'baja', className = '' }) {
  const c = COLORES[color] || COLORES.Negro;
  const alta = tipo === 'alta';
  return (
    <svg viewBox="0 0 240 140" className={className} role="img" aria-label={`Zapatilla ${color}`}>
      <ellipse cx="122" cy="126" rx="98" ry="6" fill="#0f0e0e" opacity="0.12" />
      {/* suela */}
      <path d="M20 102 C18 116 28 121 40 121 L206 121 C220 121 227 113 223 101 L221 96 L22 96 Z" fill={c.suela} stroke="#0f0e0e" strokeOpacity="0.15" />
      <path d="M24 109 L221 109" stroke="#0f0e0e" strokeOpacity="0.12" />
      {/* capellada (la parte de arriba) */}
      <path
        d={alta
          ? 'M24 98 L24 44 C24 30 34 24 48 24 L72 24 C76 34 86 40 100 42 L118 44 C132 46 138 52 142 58 C162 62 186 68 204 76 C218 82 222 90 220 98 Z'
          : 'M24 98 L26 74 C28 62 36 56 48 56 L78 54 C88 38 104 32 120 34 C132 36 138 44 142 54 C162 60 186 68 204 76 C218 82 222 90 220 98 Z'}
        fill={c.hex} stroke="#0f0e0e" strokeOpacity="0.2"
      />
      <path d="M176 67 C198 73 216 81 220 97 L178 98 Z" fill="#fff" opacity="0.13" />
      <path d={alta ? 'M24 98 L24 50 C24 40 28 34 36 32 L44 98 Z' : 'M24 98 L26 74 C28 64 34 60 42 58 L46 98 Z'} fill="#000" opacity="0.12" />
      <path
        d={alta ? 'M48 24 L72 24 C76 34 86 40 100 42' : 'M78 54 C88 40 104 34 120 36 C130 37 136 44 140 52'}
        fill="none" stroke="#0f0e0e" strokeOpacity="0.25" strokeWidth="2"
      />
      {/* tira lateral */}
      <path d="M62 91 C96 71 138 67 178 79" fill="none" stroke={c.detalle} strokeWidth="6" strokeLinecap="round" />
      {/* cordones */}
      {CORDONES[tipo].map(([x, y]) => (
        <line key={x} x1={x - 5} y1={y + 3} x2={x + 5} y2={y - 3} stroke={c.detalle} strokeWidth="3" strokeLinecap="round" />
      ))}
      <text x={alta ? 42 : 52} y={alta ? 74 : 86} fontSize="15" fontWeight="800" fill={c.detalle}>Ω</text>
    </svg>
  );
}
