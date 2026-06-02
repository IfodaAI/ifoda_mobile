<template>
  <Teleport to="body">
    <Transition name="dlg">
      <div v-if="modelValue" class="dlg-root" role="dialog" aria-modal="true" :aria-label="title">
        <div class="dlg-scrim" @click="onBackdrop" />

        <div class="dlg" :class="[`dlg--${variant}`]">
          <div
            v-if="icon || variant !== 'default'"
            class="dlg__icon"
            :class="`dlg__icon--${variant}`"
            aria-hidden="true"
          >
            <slot name="icon">
              <svg
                v-if="variant === 'danger'"
                width="24"
                height="24"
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
                width="24"
                height="24"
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
                width="24"
                height="24"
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
                class="dlg__btn dlg__btn--text"
                @click="onCancel"
              >
                {{ cancelText }}
              </button>
              <button
                v-if="confirmText"
                type="button"
                class="dlg__btn dlg__btn--filled"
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
/* ===== Material 3 Dialog =====
 * M3 spec: 28px corner radius, left-aligned title and body, actions in
 * bottom-right (Text + Filled pair), top-left colored icon (no circle bg),
 * solid scrim (no blur).
 */
.dlg-root {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: grid;
  place-items: center;
  padding: 24px;
}

.dlg-scrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.32);
}

.dlg {
  position: relative;
  background: var(--surface-container-high, var(--bg-elevated));
  border-radius: 28px; /* M3 large container shape */
  padding: 24px;
  width: 100%;
  max-width: 360px;
  box-shadow: var(--elev-3, 0 8px 24px rgba(0, 0, 0, 0.3));
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.dlg__icon {
  align-self: flex-start;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  margin-bottom: 16px;
  color: var(--brand);
}
.dlg__icon--danger {
  color: var(--danger);
}
.dlg__icon--success {
  color: var(--success);
}
.dlg__icon--info {
  color: var(--info);
}

.dlg__title {
  /* M3 headline-small */
  font-family: var(--font-display);
  font-size: 24px;
  line-height: 32px;
  font-weight: 500;
  color: var(--text);
  margin: 0 0 16px;
  letter-spacing: 0;
}

.dlg__message {
  /* M3 body-medium */
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--text-secondary);
  margin: 0;
}

.dlg__body {
  margin: 12px 0 0;
  color: var(--text);
}

/* ---------- Actions: M3 bottom-right text + filled pair ---------- */
.dlg__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}
.dlg__actions--stacked {
  flex-direction: column;
  align-items: stretch;
}

.dlg__btn {
  border: none;
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.1px;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 180ms var(--ease-emphasized),
    box-shadow 200ms var(--ease-emphasized);
  position: relative;
  overflow: hidden;
}

/* M3 Text button */
.dlg__btn--text {
  background: transparent;
  color: var(--brand);
  padding: 10px 12px;
  min-width: 64px;
  border-radius: var(--radius-pill);
}
.dlg__btn--text:hover {
  background: var(--brand-tint);
}
.dlg__btn--text:active {
  background: var(--brand-tint-strong);
}

/* M3 Filled button */
.dlg__btn--filled {
  background: var(--brand);
  color: var(--text-on-brand);
  padding: 10px 24px;
  min-width: 64px;
  border-radius: var(--radius-pill);
  box-shadow: var(--elev-1);
}
.dlg__btn--filled:hover {
  background: var(--brand-hover);
  box-shadow: var(--elev-2);
}

.dlg__btn--danger {
  background: var(--danger);
  color: #ffffff;
}
.dlg__btn--danger:hover {
  filter: brightness(0.92);
}

/* ---------- Transition ---------- */
.dlg-enter-active,
.dlg-leave-active {
  transition: opacity 200ms var(--ease-emphasized);
}
.dlg-enter-active .dlg,
.dlg-leave-active .dlg {
  transition:
    transform 300ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    opacity 200ms var(--ease-emphasized);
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
