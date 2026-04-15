import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  
  optimizeDeps: {
    include: ['ag-charts-community', 'ag-charts-enterprise', 'ag-charts-react'],
  },
})
