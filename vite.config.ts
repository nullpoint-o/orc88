import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

const rootDir = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));

function normalizeBasePath(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    return fallback;
  }
  if (trimmed === '.' || trimmed === './') {
    return './';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, rootDir, '');
  const base = normalizeBasePath(
    env.VITE_BASE_PATH || process.env.VITE_BASE_PATH,
    command === 'serve' ? '/' : './',
  );
  let outDir = 'dist';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into <outDir>/src/assets so asset URLs resolved via
      // BASE_URL (e.g. "./src/assets/images/..." or "/Ventara/src/assets/images/...")
      // work cleanly in production builds and subpath deployments.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        configResolved(config): void {
          outDir = config.build.outDir || 'dist';
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, outDir);
          const srcAssets = path.resolve(rootDir, 'src', 'assets');
          const distAssets = path.resolve(distDir, 'src', 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': rootDir,
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'gsap',
        'gsap/SplitText',
        'gsap/Flip',
        'gsap/CustomEase',
        'gsap/DrawSVGPlugin',
        '@gsap/react',
        'lucide-react',
      ],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
