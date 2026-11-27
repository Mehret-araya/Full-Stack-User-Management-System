/**
 * @fileoverview Vite bundler configuration for the React frontend.
 * Registers the official React plugin for JSX transformation and Fast Refresh.
 */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Export Vite configuration (see https://vite.dev/config/ for full options)
export default defineConfig({
  // Enable React JSX support and Hot Module Replacement (HMR)
  plugins: [react()],
})
