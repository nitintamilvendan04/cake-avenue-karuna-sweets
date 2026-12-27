import { resolve } from 'path';
import { defineConfig } from 'vite';

/**
 * Mirrors Vercel's /admin -> /admin.html rewrite in local dev & preview servers.
 */
function adminRoutePlugin() {
  const rewrite = (req, _res, next) => {
    if (req.url === '/admin' || req.url === '/admin/') {
      req.url = '/admin.html';
    } else if (req.url?.startsWith('/admin?') || req.url?.startsWith('/admin/?')) {
      const q = req.url.slice(req.url.indexOf('?'));
      req.url = `/admin.html${q}`;
    }
    next();
  };
  return {
    name: 'cake-avenue-admin-route',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [adminRoutePlugin()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});
