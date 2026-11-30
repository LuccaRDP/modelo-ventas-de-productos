// Configuración pública de la tienda (WhatsApp, mayorista, promo 2x1...)
import { create } from 'zustand';
import { api } from '../api.js';

export const useConfig = create((set) => ({
  config: null,
  cargar: async () => {
    try {
      set({ config: await api.get('/config') });
    } catch {
      // si el servidor no responde, la tienda muestra el error en cada página
    }
  },
  actualizar: (config) => set({ config }),
}));
