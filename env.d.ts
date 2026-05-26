/// <reference types="vite/client" />

declare const __APP_VERSION__: string
declare const __IFODA_PLATFORM__: 'ios' | 'android'

declare module '*.platform.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_SENTRY_DSN?: string
}
