// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  // La página siguiente se descarga al pasar el mouse por su enlace: el viaje no espera a la red
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Sin la barra de herramientas de Astro: en dev la página se ve igual que en producción
  devToolbar: { enabled: false },
});
