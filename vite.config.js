import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Tudo que começa com VITE_ fica visível no site: a chave secreta nunca pode estar ali.
  for (const [name, value] of Object.entries(loadEnv(mode, process.cwd()))) {
    if (value.startsWith('sb_secret_')) {
      throw new Error(`${name} contém a chave SECRETA do Supabase. Use a Publishable key (sb_publishable_...).`)
    }
  }
  return { plugins: [react()] }
})
