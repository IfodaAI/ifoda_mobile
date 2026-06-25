import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfigFn from './vite.config'

// vite.config.ts callable (`defineConfig(({ mode }) => ...)`) qilingan,
// `mergeConfig` esa statik konfigurani kutadi. Shu sababli avval funksiyani
// chaqirib resolved config olamiz.
export default defineConfig(async (configEnv) => {
  const baseConfig =
    typeof viteConfigFn === 'function' ? await viteConfigFn(configEnv) : viteConfigFn

  return mergeConfig(baseConfig, {
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
    },
  })
})
