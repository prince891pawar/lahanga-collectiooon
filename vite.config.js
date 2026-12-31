import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Use React's automatic JSX runtime so JSX files do not need a `React` binding.
  esbuild: {
    jsx: 'automatic',
  },
  plugins: [tailwindcss()],
})
