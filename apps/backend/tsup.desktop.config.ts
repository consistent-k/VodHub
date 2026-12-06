import { defineConfig } from 'tsup';

export default defineConfig({
    entry: { desktop: 'src/app.tsx' },
    outDir: 'dist/desktop',
    format: 'cjs',
    target: 'node24',
    platform: 'node',
    clean: true,
    splitting: false,
    dts: false,
    noExternal: [/.*/]
});
