import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf-8')) as {
  version: string
}

type Platform = 'ios' | 'android'

// Build-time platform resolver: imports ending with `.platform.vue` are
// rewritten to `.ios.vue` or `.android.vue` based on Vite mode or IFODA_PLATFORM env.
// Only the chosen variant lands in the bundle, so iOS/Android builds stay lean.
function platformResolver(platform: Platform): Plugin {
  return {
    name: 'ifoda-platform-resolver',
    enforce: 'pre',
    async resolveId(source, importer) {
      const match = source.match(/^(.*)\.platform(\.[a-z0-9]+)$/i)
      if (!match) return null
      const replaced = `${match[1]}.${platform}${match[2]}`
      const resolved = await this.resolve(replaced, importer, { skipSelf: true })
      return resolved?.id ?? null
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const platform: Platform =
    mode === 'android' || process.env.IFODA_PLATFORM === 'android' ? 'android' : 'ios'

  return {
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __IFODA_PLATFORM__: JSON.stringify(platform),
    },
    plugins: [platformResolver(platform), vue()],
    server: {
      // Allow Android emulator (10.0.2.2) + LAN devices to load HMR client.
      // Vite 8 strict-checks Host header by default.
      host: '0.0.0.0',
      allowedHosts: true,
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
