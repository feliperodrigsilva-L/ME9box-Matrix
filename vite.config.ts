/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // base: './' produces relative asset paths in the built HTML. Two reasons:
  //  1. dist/index.html works when opened directly from disk (file://) —
  //     preserves the prototype's "no server required" property.
  //  2. GitHub Pages serves this repo under a subpath
  //     (https://<user>.github.io/<repo>/), and relative paths resolve
  //     correctly under any subpath without hardcoding.
  // Do NOT change to '/' or the Pages deploy in .github/workflows/pages.yml
  // will break — assets will 404 under the /ME9box-Matrix/ subpath.
  base: './',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
