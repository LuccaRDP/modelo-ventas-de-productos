// Sesión del vendedor (se guarda en el navegador para no tener que ingresar cada vez)
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useSesion = create(
  persist(
    (set) => ({
      token: null,
      entrar: (token) => set({ token }),
      salir: () => set({ token: null }),
    }),
    { name: 'omega-sesion' },
  ),
);
