<template>
  <teleport to="body">
    <Transition name="cd">
      <div
        v-if="ui.confirmState.open"
        class="cd-overlay"
        @click.self="cancel"
        role="dialog"
        aria-modal="true"
      >
        <div class="cd-alert" :class="{ 'cd-alert--destructive': isDestructive }">
          <div class="cd-body">
            <h2 v-if="ui.confirmState.title" class="cd-title">{{ ui.confirmState.title }}</h2>
            <p class="cd-message">{{ ui.confirmState.message }}</p>
          </div>

          <div class="cd-actions">
            <button class="cd-btn cd-btn--cancel" type="button" @click="cancel">
              {{ ui.confirmState.cancelText }}
            </button>
            <button
              class="cd-btn cd-btn--confirm"
              :class="{ 'cd-btn--danger': isDestructive }"
              type="button"
              @click="confirm"
            >
              {{ ui.confirmState.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '../stores/ui'

const ui = useUiStore()

const isDestructive = computed(() => {
  const text = (ui.confirmState.confirmText || '').toLowerCase()
  return /olib tashlash|o['']chir|delete|remove|удал/i.test(text)
})

function cancel() {
  ui.resolveConfirm(false)
}
function confirm() {
  ui.resolveConfirm(true)
}
</script>

<style scoped>
.cd-overlay {
  position: fixed;
  inset: 0;
  background: color-mix(in srgb, #000 32%, transparent);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 10000;
}

.cd-alert {
  width: min(270px, 100%);
  background: var(--surface-elevated, var(--bg-elevated));
  backdrop-filter: var(--glass-blur, blur(20px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(20px) saturate(180%));
  border-radius: 14px;
  overflow: hidden;
  box-shadow:
    0 24px 60px color-mix(in srgb, #000 30%, transparent),
    0 4px 14px color-mix(in srgb, #000 14%, transparent);
}

.cd-body {
  padding: 19px 16px 18px;
  text-align: center;
}

.cd-title {
  margin: 0 0 5px 0;
  font-family: var(--font-sans);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
}

.cd-message {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.4;
  color: var(--text-secondary);
}

.cd-actions {
  display: flex;
  align-items: stretch;
  border-top: 0.5px solid var(--separator);
}

.cd-btn {
  flex: 1;
  min-height: 44px;
  border: none;
  background: transparent;
  color: var(--brand);
  font-family: var(--font-sans);
  font-size: 17px;
  font-weight: 400;
  letter-spacing: -0.01em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.cd-btn:active {
  background: color-mix(in srgb, var(--text) 10%, transparent);
}
.cd-btn + .cd-btn {
  border-left: 0.5px solid var(--separator);
}

.cd-btn--confirm {
  font-weight: 600;
}

.cd-btn--danger {
  color: var(--danger);
}

/* Transition */
.cd-enter-active,
.cd-leave-active {
  transition: opacity 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.cd-enter-active .cd-alert,
.cd-leave-active .cd-alert {
  transition: transform 240ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.cd-enter-from,
.cd-leave-to {
  opacity: 0;
}
.cd-enter-from .cd-alert {
  transform: scale(1.12);
}
.cd-leave-to .cd-alert {
  transform: scale(0.96);
}
</style>
