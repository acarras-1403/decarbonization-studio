import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // jsPDF and the report writer are imported dynamically where the download
  // starts, so Rollup gives them their own chunk and neither loads on first
  // paint (build lesson 15).
  build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
})
