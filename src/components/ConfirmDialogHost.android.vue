<template>
  <teleport to="body">
    <Transition name="cd">
      <div
        v-if="ui.confirmState.open"
        class="cd-scrim"
        @click.self="cancel"
        role="dialog"
        aria-modal="true"
      >
        <div class="cd-dialog" :class="{ 'cd-dialog--destructive': isDestructive }">
          <div v-if="isDestructive" class="cd-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </div>

          <h2 v-if="ui.confirmState.title" class="cd-title">{{ ui.confirmState.title }}</h2>
          <p class="cd-message">{{ ui.confirmState.message }}</p>

          <div class="cd-actions">
            <button class="cd-btn cd-btn--text" type="button" @click="cancel">
              {{ ui.confirmState.cancelText }}
            </button>
            <button
              class="cd-btn cd-btn--filled"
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
/* Material 3 dialog */
.cd-scrim {
  position: fixed;
  inset: 0;
  background: color-mix(in srgb, #000 32%, transparent);
  display: grid;
  place-items: center;
  padding: 24px;
  z-index: 10000;
}

.cd-dialog {
  width: min(360px, 100%);
  background: var(--surface-container-high, var(--bg-elevated));
  color: var(--text);
  border-radius: 28px;
  padding: 24px 24px 18px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  /* Material elevation level 3 */
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 30%, transparent),
    0 6px 12px color-mix(in srgb, #000 15%, transparent),
    0 12px 24px color-mix(in srgb, #000 10%, transparent);
}

.cd-icon {
  width: 24px;
  height: 24px;
  color: var(--brand);
  margin-bottom: 16px;
  align-self: flex-start;
}
.cd-dialog--destructive .cd-icon {
  color: var(--danger);
}
.cd-icon svg {
  width: 100%;
  height: 100%;
}

.cd-title {
  margin: 0 0 16px 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 24px;
  font-weight: 500;
  line-height: 32px;
  letter-spacing: 0;
  color: var(--text);
  width: 100%;
}

.cd-message {
  margin: 0 0 24px 0;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: 0.01em;
  color: var(--text-secondary);
  width: 100%;
}

.cd-actions {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  margin-top: auto;
}

.cd-btn {
  min-height: 40px;
  padding: 10px 16px;
  border-radius: 999px;
  border: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.02em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 160ms cubic-bezier(0.2, 0, 0, 1),
    color 160ms cubic-bezier(0.2, 0, 0, 1);
}

/* Material text button */
.cd-btn--text {
  color: var(--brand);
}
.cd-btn--text:hover,
.cd-btn--text:focus-visible {
  background: color-mix(in srgb, var(--brand) 8%, transparent);
}
.cd-btn--text:active {
  background: color-mix(in srgb, var(--brand) 14%, transparent);
}

/* Material filled tonal button (default) */
.cd-btn--filled {
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  padding: 10px 24px;
}
.cd-btn--filled:hover,
.cd-btn--filled:focus-visible {
  background: var(--brand-hover, var(--brand));
}
.cd-btn--filled:active {
  background: var(--brand-hover, var(--brand));
  box-shadow: inset 0 0 0 100px color-mix(in srgb, #000 8%, transparent);
}

/* Destructive */
.cd-btn--danger.cd-btn--filled {
  background: var(--danger);
  color: var(--text-on-brand, #fff);
}
.cd-btn--danger.cd-btn--filled:hover {
  filter: brightness(0.94);
}

/* Transition */
.cd-enter-active,
.cd-leave-active {
  transition: opacity 200ms cubic-bezier(0.2, 0, 0, 1);
}
.cd-enter-active .cd-dialog,
.cd-leave-active .cd-dialog {
  transition: transform 240ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.cd-enter-from,
.cd-leave-to {
  opacity: 0;
}
.cd-enter-from .cd-dialog {
  transform: scale(0.85) translateY(8px);
}
.cd-leave-to .cd-dialog {
  transform: scale(0.92);
}
</style>
