<template>
  <div class="toast-host" aria-live="polite" aria-relevant="additions removals">
    <TransitionGroup name="toast" tag="div" class="toast-stack">
      <div
        v-for="t in ui.toasts"
        :key="t.id"
        class="toast"
        :class="[t.kind, platform]"
        role="status"
      >
        <span class="icon" :class="t.kind" aria-hidden="true">
          <CheckCircle2 v-if="t.kind === 'success'" :size="20" :stroke-width="2.25" />
          <AlertCircle v-else-if="t.kind === 'error'" :size="20" :stroke-width="2.25" />
          <Info v-else :size="20" :stroke-width="2.25" />
        </span>

        <span class="msg">{{ t.message }}</span>

        <button v-if="t.action" class="act" type="button" @click="handleAction(t.id, t.action.to)">
          {{ t.action.label }}
        </button>

        <button class="x" type="button" @click="ui.removeToast(t.id)" aria-label="Yopish">
          <X :size="16" :stroke-width="2.25" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '../stores/ui'
import { useRouter } from 'vue-router'
import { X, CheckCircle2, AlertCircle, Info } from '@lucide/vue'

const ui = useUiStore()
const router = useRouter()
const platform = __IFODA_PLATFORM__

function handleAction(id: string, to: string) {
  ui.removeToast(id)
  router.push(to)
}
</script>

<style scoped>
.toast-host {
  position: fixed;
  left: 12px;
  right: 12px;
  top: calc(var(--safe-top, 0px) + 12px);
  z-index: 9999;
  pointer-events: none;
}

.toast-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 12px 12px 14px;
  border-radius: var(--radius-lg, 20px);
  border: 1px solid var(--separator);
  background: var(--surface-elevated, var(--bg-elevated));
  color: var(--text);
  font-family: var(--font-sans);
  position: relative;
  overflow: hidden;
}

/* iOS — glass + soft float shadow */
.toast.ios {
  backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.1),
    0 2px 6px rgba(0, 0, 0, 0.06);
}

/* Android — Material elevation on container-high */
.toast.android {
  background: var(--surface-container-high, var(--bg-elevated));
  box-shadow: var(--elev-3, 0 4px 12px rgba(0, 0, 0, 0.18));
  border-color: transparent;
}

/* Accent stripe on left edge — kind-aware */
.toast::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  border-radius: 3px 0 0 3px;
  background: var(--text-tertiary);
  opacity: 0.6;
}
.toast.success::before {
  background: var(--brand);
  opacity: 1;
}
.toast.error::before {
  background: var(--danger);
  opacity: 1;
}
.toast.info::before {
  background: var(--text-tertiary);
  opacity: 0.7;
}

/* Leading status icon — circular tint chip */
.icon {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-pill, 999px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}
.icon.success {
  background: var(--brand-tint);
  color: var(--brand);
}
.icon.error {
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  color: var(--danger);
}
.icon.info {
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text-secondary);
}

.msg {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  line-height: 1.38;
  font-weight: 500;
  color: var(--text);
  padding-top: 5px;
  /* Preserve `\n` in programmatic toast messages (e.g. DEV network-error
     diagnostics in `src/api/index.ts`). Also wrap long URLs/words so the
     debug toast doesn't overflow on narrow screens. */
  white-space: pre-line;
  word-break: break-word;
}

/* Brand-tinted pill action — matches app primitives */
.act {
  flex: none;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-pill, 999px);
  border: 1px solid transparent;
  background: var(--brand-tint);
  color: var(--brand);
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 12.5px;
  letter-spacing: -0.005em;
  cursor: pointer;
  align-self: center;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.toast.android .act {
  transition:
    transform 160ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    background 160ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
}
.act:active {
  background: var(--brand-tint-strong);
  transform: scale(0.97);
}

/* Close button — quiet, icon-only */
.x {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-pill, 999px);
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  align-self: flex-start;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    color 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.toast.android .x {
  transition:
    transform 160ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    background 160ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    color 160ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
}
.x:active {
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text);
  transform: scale(0.985);
}

/* Enter / leave transitions — slide-down + fade */
.toast-enter-active {
  transition:
    opacity 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.toast-leave-active {
  transition:
    opacity 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  position: absolute;
  left: 0;
  right: 0;
}
.toast.android.toast-enter-active,
.toast.android.toast-leave-active {
  transition-timing-function: var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
.toast-move {
  transition: transform 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
</style>
