import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { API_BASE_PATH } from '../../packages/shared/src/api-routes.ts';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src')
        }
    },
    server: {
        port: 3000,
        proxy: {
            [API_BASE_PATH]: {
                target: process.env.API_BASE_URL || 'http://127.0.0.1:8888',
                changeOrigin: true
            }
        }
    }
});
