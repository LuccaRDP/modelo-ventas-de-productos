# Modelo de ventas de productos · Tienda OMEGA

Tienda online con panel para el vendedor, pensada para un emprendimiento de zapatillas.
Es el modelo de muestra de **SolvUp** y la base del sistema para el cliente Bari.

## Qué hace

**Tienda (cliente)**
- Inicio con destacados, categorías y avisos de promociones.
- Catálogo con filtros por categoría, talle, color, ofertas y búsqueda.
- Página de producto: elegir color, talle (solo los que tienen stock) y cantidad.
- Carrito que se guarda en el navegador.
- **Venta mayorista**: desde 6 pares surtidos el precio baja solo.
- **Promo 2x1**: llevando 2 pares, el más barato es gratis. Si también califica para mayorista, se aplica lo que más le conviene al cliente.
- Al confirmar, el stock se **reserva 60 minutos** con cuenta regresiva.
- El pedido se envía por WhatsApp con el mensaje ya escrito (también Instagram y Facebook).
- **Chatbot con IA** (Groq) que busca productos, talles, precios y pedidos reales.

**Panel del vendedor** (`/panel`)
- Resumen: ventas y ganancia del mes, gráfico de 6 meses, más vendidos y qué reponer.
- Productos y precios: crear, editar, publicar/ocultar, con cálculo de ganancia al instante.
- Stock por color y talle, se guarda solo.
- Pedidos: filtros por estado y tipo, cambiar estado, extender la reserva, WhatsApp al cliente.
- Configuración: activar la promo 2x1 y la venta mayorista con un interruptor, datos de contacto.

## Tecnologías

| Parte | Herramientas |
|---|---|
| Cliente | React + Vite, Tailwind CSS, React Router, Zustand |
| Servidor | Node.js + Express |
| Base de datos | MySQL |

## Estructura

```
modelo-ventas-de-productos/
├── servidor/
│   ├── db/esquema.sql        ← crea la base con datos de ejemplo
│   ├── src/
│   │   ├── index.js          ← arranca el servidor
│   │   ├── db.js             ← conexión a MySQL
│   │   ├── precios.js        ← reglas de precios (mayorista y 2x1)
│   │   ├── auth.js           ← login del panel
│   │   ├── datos.js          ← funciones compartidas (reservas, stock)
│   │   └── rutas/            ← tienda.js, panel.js, chat.js
│   └── .env.example          ← copiar como .env
└── cliente/
    └── src/
        ├── App.jsx           ← todas las rutas (páginas)
        ├── api.js            ← llamadas al servidor
        ├── store/            ← carrito, sesión y configuración (Zustand)
        ├── componentes/      ← Zapatilla, TarjetaProducto, Chatbot...
        ├── paginas/tienda/   ← Inicio, Catálogo, Producto, Carrito, Pedido
        └── paginas/panel/    ← Login, Resumen, Productos, Stock, Pedidos, Configuración
```

## Cómo correrlo

Necesitás Node.js 20 o más nuevo y MySQL.

1. Crear la base: ejecutar `servidor/db/esquema.sql` en MySQL Workbench (o `mysql -u root -p < servidor/db/esquema.sql`).
2. Servidor:
   ```
   cd servidor
   copy .env.example .env      (en Mac/Linux: cp .env.example .env)
   npm install
   npm run dev
   ```
   Completá en `.env` tu contraseña de MySQL (y el puerto si no es 3306).
3. Cliente (en otra terminal):
   ```
   cd cliente
   npm install
   npm run dev
   ```
4. Abrir http://localhost:5173 · Panel: http://localhost:5173/panel (usuario `admin`, contraseña `omega123`).

La guía paso a paso para Windows está en [GUIA.md](GUIA.md).

## Chatbot (opcional)

Crear una clave gratis en https://console.groq.com/keys y pegarla en `GROQ_API_KEY` del `.env`.
Sin clave, la tienda funciona igual y el chat ofrece el WhatsApp.

---
Desarrollado por Lucca Ritorto · Nexus

## Capturas
![Inicio](imagenes-muestra/inicio.png)
![Carrito con 2x1](imagenes-muestra/carrito2x1.png)
![Panel - Resumen](imagenes-muestra/resumen.png)
![Panel - Productos](imagenes-muestra/productos.png)