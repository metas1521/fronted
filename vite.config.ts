import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5000,
    strictPort: false,
    // Permitir todos los hosts (incluye el túnel)
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5000,
    strictPort: false,
    // Permitir todos los hosts (incluye el túnel)
    allowedHosts: true,
  },
  define: {
    // Definir las variables de entorno para TypeScript
    'import.meta.env': '{}',
  },
});
