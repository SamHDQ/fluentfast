import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Solo el renderer (sin Electron): sirve para probar la interfaz en un navegador.
export default defineConfig({
  plugins: [react()]
})
