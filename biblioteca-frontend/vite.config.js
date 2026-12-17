/**
 * Configuración de Vite (herramienta de construcción del framework Vue).
 * - `npm run dev`     servidor de desarrollo con recarga en caliente.
 * - `npm run build`   versión de producción en dist/.
 * - `npm run build:portable`  un único index.html en dist-portable/ que se abre con doble clic.
 */
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
    base: './',
    plugins: mode === 'portable' ? [vue(), viteSingleFile()] : [vue()],
    build: {
        outDir: mode === 'portable' ? 'dist-portable' : 'dist',
        assetsInlineLimit: mode === 'portable' ? 100000000 : 4096
    },
    server: { port: 5173, open: true }
}));
