<template>
  <Teleport to="body">
    <Transition name="dlg">
      <div v-if="modelValue" class="dlg-root" role="dialog" aria-modal="true" :aria-label="title">
        <div class="dlg-backdrop" @click="onBackdrop" />

        <div class="dlg" :class="[`dlg--${variant}`]">
          <div v-if="icon || variant !== 'default'" class="dlg__icon-wrap">
            <div class="dlg__icon" :class="`dlg__icon--${variant}`" aria-hidden="true">
              <slot name="icon">
                <svg
                  v-if="variant === 'danger'"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 9v4M12 17h.01" />
                  <path
                    d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                  />
                </svg>
                <svg
                  v-else-if="variant === 'success'"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <svg
                  v-else-if="variant === 'info'"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
              </slot>
            </div>
          </div>

          <h2 v-if="title" class="dlg__title">{{ title }}</h2>
          <p v-if="message" class="dlg__message">{{ message }}</p>

          <div v-if="$slots.default" class="dlg__body">
            <slot />
          </div>

          <div class="dlg__actions" :class="{ 'dlg__actions--stacked': stackedActions }">
            <slot name="actions">
              <button
                v-if="cancelText"
                type="button"
                class="dlg__btn dlg__btn--cancel"
                @click="onCancel"
              >
                {{ cancelText }}
              </button>
              <button
                v-if="confirmText"
                type="button"
                class="dlg__btn dlg__btn--confirm"
                :class="{ 'dlg__btn--danger': variant === 'danger' }"
                @click="onConfirm"
              >
                {{ confirmText }}
              </button>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    message?: string
    cancelText?: string
    confirmText?: string
    variant?: 'default' | 'danger' | 'success' | 'info'
    dismissible?: boolean
    icon?: boolean
    stackedActions?: boolean
  }>(),
  {
    variant: 'default',
    dismissible: true,
    icon: false,
    stackedActions: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

function close() {
  emit('update:modelValue', false)
}
function onConfirm() {
  emit('confirm')
  close()
}
function onCancel() {
  emit('cancel')
  close()
}
function onBackdrop() {
  if (props.dismissible) close()
}

// Body scroll lock
watch(
  () => props.modelValue,
  (open) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = open ? 'hidden' : ''
  },
  { immediate: true },
)
onUnmounted(() => {
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})

// Escape closes
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue && props.dismissible) close()
}
watch(
  () => props.modelValue,
  (open) => {
    if (typeof window === 'undefined') return
    if (open) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  },
)
</script>

<style scoped>
.dlg-root {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: grid;
  place-items: center;
  padding: 20px;
}

.dlg-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.dlg {
  position: relative;
  background: var(--bg-elevated);
  border-radius: 18px;
  padding: 24px 22px 18px;
  width: 100%;
  max-width: 340px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.3);
  text-align: center;
}

.dlg__icon-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 14px;
}

.dlg__icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--brand-tint);
  color: var(--brand);
}
.dlg__icon--danger {
  background: rgba(255, 59, 48, 0.14);
  color: var(--danger);
}
.dlg__icon--success {
  background: rgba(52, 199, 89, 0.16);
  color: var(--success);
}
.dlg__icon--info {
  background: rgba(0, 122, 255, 0.14);
  color: var(--info);
}

.dlg__title {
  font: var(--text-headline, 600 17px/22px var(--font-sans));
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
  margin: 0 0 6px;
  letter-spacing: -0.01em;
}

.dlg__message {
  font: var(--text-callout, 400 16px/21px var(--font-sans));
  color: var(--text-secondary);
  margin: 0 0 18px;
  line-height: 1.4;
}

.dlg__body {
  margin: 8px 0 16px;
  text-align: left;
}

/* ---------- Actions (iOS alert pattern: horizontal split buttons) ---------- */
.dlg__actions {
  display: flex;
  margin: 14px -22px -18px;
  border-top: 0.5px solid var(--separator);
}
.dlg__actions--stacked {
  flex-direction: column;
}
.dlg__actions--stacked .dlg__btn + .dlg__btn {
  border-top: 0.5px solid var(--separator);
  border-left: none;
}

.dlg__btn {
  flex: 1;
  background: transparent;
  border: none;
  padding: 14px 12px;
  font-size: 17px;
  color: var(--brand);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 120ms ease;
}
.dlg__btn:active {
  background: var(--brand-tint);
}
.dlg__btn + .dlg__btn {
  border-left: 0.5px solid var(--separator);
}
.dlg__btn--cancel {
  color: var(--text-secondary);
  font-weight: 400;
}
.dlg__btn--confirm {
  font-weight: 600;
}
.dlg__btn--danger {
  color: var(--danger);
  font-weight: 600;
}
.dlg__btn--danger:active {
  background: rgba(255, 59, 48, 0.12);
}

/* ---------- Transition ---------- */
.dlg-enter-active,
.dlg-leave-active {
  transition: opacity 200ms ease;
}
.dlg-enter-active .dlg,
.dlg-leave-active .dlg {
  transition:
    transform 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 200ms ease;
}
.dlg-enter-from,
.dlg-leave-to {
  opacity: 0;
}
.dlg-enter-from .dlg,
.dlg-leave-to .dlg {
  opacity: 0;
  transform: scale(0.92);
}

@media (prefers-reduced-motion: reduce) {
  .dlg-enter-active .dlg,
  .dlg-leave-active .dlg {
    transition: none;
  }
}
</style>
