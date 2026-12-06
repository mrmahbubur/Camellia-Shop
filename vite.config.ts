import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, Plugin } from 'vite';
import { prerenderDistDirectory } from './src/utils/prerenderSeo';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveBasePath(): string {
  const raw = process.env.VITE_BASE_PATH?.trim();
  if (!raw || raw === './') return './';
  if (raw === '/') return '/';
  return `/${raw.replace(/^\/+|\/+$/g, '')}/`;
}

function stripStaticRootFallback(): Plugin {
  return {
    name: 'strip-static-root-fallback',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(
          /<!--\s*GH_STATIC_FALLBACK_START\s*-->[\s\S]*?<!--\s*GH_STATIC_FALLBACK_END\s*-->\s*/g,
          ''
        );
      }
    }
  };
}

function prerenderSeoRoutesPlugin(basePath: string, isDocsBuild: boolean): Plugin {
  let resolvedOutDir = path.resolve(__dirname, isDocsBuild ? 'docs' : 'dist');
  return {
    name: 'camellia-prerender-seo',
    apply: 'build',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (process.env.CAMELLIA_SKIP_PRERENDER === '1') return;
      prerenderDistDirectory(resolvedOutDir, {
        basePath,
        includeProducts: !isDocsBuild,
        onlyCoreFiles: isDocsBuild
      });
    }
  };
}

export default defineConfig(() => {
  const isDocsBuild = process.env.VITE_STATIC_DOCS === '1';
  const basePath = resolveBasePath();

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      stripStaticRootFallback(),
      prerenderSeoRoutesPlugin(basePath, isDocsBuild)
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: isDocsBuild
      ? {
          outDir: 'docs',
          emptyOutDir: true,
          copyPublicDir: false,
          rollupOptions: {
            output: {
              entryFileNames: 'assets/camellia-app.js',
              chunkFileNames: 'assets/camellia-[name].js',
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith('.css')) {
                  return 'assets/camellia-app.css';
                }
                return 'assets/[name]-[hash][extname]';
              }
            }
          }
        }
      : {
          outDir: 'dist',
          rollupOptions: {
            output: {
              manualChunks(id) {
                if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/scheduler')) {
                  return 'react-vendor';
                }
                if (id.includes('node_modules/lucide-react')) {
                  return 'icons-vendor';
                }
                if (
                  id.includes('shopzBundledCsvSnapshot') ||
                  id.includes('catalogRecords') ||
                  id.includes('amazonProductsData') ||
                  id.includes('seoCatalogData')
                ) {
                  return 'catalog-data';
                }
              }
            }
          }
        },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
