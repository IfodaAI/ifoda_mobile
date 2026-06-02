<template>
  <Transition :name="platform === 'android' ? 'ob-md' : 'ob-ios'">
    <div
      v-if="!isOnline"
      class="banner"
      :class="platform === 'android' ? 'banner--md' : 'banner--ios'"
      role="status"
      aria-live="polite"
    >
      <span class="banner__icon" aria-hidden="true">
        <WifiOff :size="16" :stroke-width="2.2" />
      </span>
      <span class="banner__text">Internet yo'q. Ulanishni tekshiring.</span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { WifiOff } from '@lucide/vue'

defineProps<{
  isOnline: boolean
}>()

const platform = __IFODA_PLATFORM__
</script>

<style scoped>
.banner {
  position: fixed;
  top: calc(var(--safe-top, 0px) + 10px);
  left: 12px;
  right: 12px;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text);
}

.banner__text {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.banner__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  color: var(--danger);
}

/* ---------- iOS: Tilted-glass ---------- */
.banner--ios {
  background: var(--surface-elevated, var(--bg-elevated));
  backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  border: 1px solid var(--separator);
  border-radius: 22px;
  box-shadow:
    0 10px 30px color-mix(in srgb, #000 14%, transparent),
    0 2px 6px color-mix(in srgb, #000 8%, transparent);
}

/* ---------- Android: Material elevated surface ---------- */
.banner--md {
  background: var(--surface-container-high, var(--bg-elevated));
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg, 16px);
  box-shadow: var(--elev-2, var(--shadow-sm));
}

/* ---------- iOS transition ---------- */
.ob-ios-enter-active,
.ob-ios-leave-active {
  transition:
    transform 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.ob-ios-enter-from,
.ob-ios-leave-to {
  opacity: 0;
  transform: translateY(-14px);
}

/* ---------- Android transition ---------- */
.ob-md-enter-active,
.ob-md-leave-active {
  transition:
    transform 260ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    opacity 260ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
}
.ob-md-enter-from,
.ob-md-leave-to {
  opacity: 0;
  transform: translateY(-14px);
}
</style>
