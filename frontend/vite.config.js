import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: '/login', // This will automatically open the login page
    proxy: {
      '/api': '', // Change 3000 to your backend port
    },
  },
})
