import { Routes, Route, Navigate } from 'react-router';
import LayoutTienda from './paginas/tienda/LayoutTienda.jsx';
import Inicio from './paginas/tienda/Inicio.jsx';
import Catalogo from './paginas/tienda/Catalogo.jsx';
import Producto from './paginas/tienda/Producto.jsx';
import Carrito from './paginas/tienda/Carrito.jsx';
import Pedido from './paginas/tienda/Pedido.jsx';
import LayoutPanel from './paginas/panel/LayoutPanel.jsx';
import Login from './paginas/panel/Login.jsx';
import Resumen from './paginas/panel/Resumen.jsx';
import Productos from './paginas/panel/Productos.jsx';
import Stock from './paginas/panel/Stock.jsx';
import Pedidos from './paginas/panel/Pedidos.jsx';
import Configuracion from './paginas/panel/Configuracion.jsx';

export default function App() {
  return (
    <Routes>
      {/* Tienda (lo que ve el cliente) */}
      <Route element={<LayoutTienda />}>
        <Route index element={<Inicio />} />
        <Route path="catalogo" element={<Catalogo />} />
        <Route path="producto/:id" element={<Producto />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="pedido/:numero" element={<Pedido />} />
      </Route>

      {/* Panel del vendedor */}
      <Route path="panel/login" element={<Login />} />
      <Route path="panel" element={<LayoutPanel />}>
        <Route index element={<Resumen />} />
        <Route path="productos" element={<Productos />} />
        <Route path="stock" element={<Stock />} />
        <Route path="pedidos" element={<Pedidos />} />
        <Route path="configuracion" element={<Configuracion />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
