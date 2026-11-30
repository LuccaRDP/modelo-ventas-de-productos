// Carrito de compras. Se guarda en el navegador (si recarga la página no se pierde).
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Cada item: { clave, producto_id, nombre, tipo, color, talle, cantidad, precio, precioMayorista, stock }
export const useCarrito = create(
  persist(
    (set) => ({
      items: [],
      agregar: (nuevo) =>
        set((estado) => {
          const clave = `${nuevo.producto_id}-${nuevo.color}-${nuevo.talle}`;
          const existe = estado.items.find((i) => i.clave === clave);
          if (existe) {
            return {
              items: estado.items.map((i) =>
                i.clave === clave ? { ...i, cantidad: Math.min(i.cantidad + nuevo.cantidad, nuevo.stock), stock: nuevo.stock } : i),
            };
          }
          return { items: [...estado.items, { ...nuevo, clave }] };
        }),
      cambiarCantidad: (clave, cantidad) =>
        set((estado) => ({
          items: estado.items.map((i) => (i.clave === clave ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stock)) } : i)),
        })),
      quitar: (clave) => set((estado) => ({ items: estado.items.filter((i) => i.clave !== clave) })),
      vaciar: () => set({ items: [] }),
    }),
    { name: 'omega-carrito' },
  ),
);
