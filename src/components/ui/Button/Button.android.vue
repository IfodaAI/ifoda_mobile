<template>
  <button
    ref="btnRef"
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      { 'btn--block': block, 'btn--loading': loading, 'btn--icon-only': iconOnly },
    ]"
    @pointerdown="addRipple"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <span class="btn__content" :class="{ 'btn__content--hidden': loading }">
      <slot name="leading" />
      <span v-if="$slots.default" class="btn__label"><slot /></span>
      <slot name="trailing" />
    </span>
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'tonal' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    block?: boolean
    iconOnly?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    block: false,
    iconOnly: false,
  },
)

const btnRef = ref<HTMLButtonElement | null>(null)

// Material 3 state-layer ripple — circular, originates from press point,
// expands and fades with the M3 emphasized easing.
function addRipple(e: PointerEvent) {
  const target = btnRef.value
  if (!target || target.disabled) return
  const rect = target.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2.2
  const ripple = document.createElement('span')
  ripple.className = 'btn__ripple'
  ripple.style.width = ripple.style.height = `${size}px`
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`
  target.appendChild(ripple)
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
}
</script>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: none;
  font-family: var(--font-sans);
  font-weight: 500;
  letter-spacing: 0.1px;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color var(--dur-fast) var(--ease-emphasized),
    box-shadow var(--dur-base) var(--ease-emphasized),
    transform var(--dur-fast) var(--ease-emphasized);
}

/* ---------- Sizes (M3 button height tokens) ---------- */
.btn--sm {
  height: 40px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  line-height: 20px;
}
.btn--md {
  height: 48px;
  padding: 0 24px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  line-height: 20px;
}
.btn--lg {
  height: 56px;
  padding: 0 28px;
  border-radius: var(--radius-pill);
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
}
.btn--icon-only.btn--sm {
  width: 40px;
  padding: 0;
}
.btn--icon-only.btn--md {
  width: 48px;
  padding: 0;
}
.btn--icon-only.btn--lg {
  width: 56px;
  padding: 0;
}

.btn--block {
  width: 100%;
}

.btn:active:not(:disabled) {
  transform: scale(0.97);
}
.btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
  box-shadow: none !important;
}

/* ---------- Filled (M3 primary) with vital gradient ---------- */
.btn--primary {
  background: linear-gradient(
    180deg,
    var(--brand-soft) 0%,
    var(--brand) 55%,
    var(--brand-hover) 100%
  );
  color: var(--text-on-brand);
  box-shadow:
    0 4px 14px -4px var(--brand-tint-strong),
    var(--elev-1);
}
.btn--primary:hover:not(:disabled) {
  background: linear-gradient(180deg, var(--brand-soft) 0%, var(--brand) 50%, var(--brand) 100%);
  box-shadow:
    0 6px 18px -4px var(--brand-tint-strong),
    var(--elev-2);
}

/* ---------- Elevated (M3 elevated button — surface w/ tint) ---------- */
.btn--secondary {
  background: var(--surface-container-low);
  color: var(--brand);
  box-shadow: var(--elev-1);
}
.btn--secondary:hover:not(:disabled) {
  background: var(--surface-container);
  box-shadow: var(--elev-2);
}

/* ---------- Tonal (M3 filled-tonal, container colour) ---------- */
.btn--tonal {
  background: var(--brand-tint);
  color: var(--on-brand-tint);
}
.btn--tonal:hover:not(:disabled) {
  filter: brightness(0.97);
}

/* ---------- Text (M3 text button) ---------- */
.btn--ghost {
  background: transparent;
  color: var(--brand);
  padding-left: 12px;
  padding-right: 12px;
}

/* ---------- Danger (M3 error semantic) ---------- */
.btn--danger {
  background: var(--danger);
  color: #ffffff;
  box-shadow: var(--elev-1);
}

/* ---------- Content ---------- */
.btn__content {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  z-index: 1;
}
.btn__content--hidden {
  visibility: hidden;
}
.btn__label {
  white-space: nowrap;
}

.btn__spinner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2.25px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: btn-md-spin 0.7s linear infinite;
  z-index: 1;
}

:deep(.btn__ripple) {
  position: absolute;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.16;
  transform: scale(0);
  animation: btn-md-ripple 0.6s cubic-bezier(0.2, 0, 0, 1);
  pointer-events: none;
  z-index: 0;
}

@keyframes btn-md-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes btn-md-ripple {
  0% {
    transform: scale(0);
    opacity: 0.2;
  }
  60% {
    opacity: 0.16;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .btn {
    transition: none;
  }
  .btn:active:not(:disabled) {
    transform: none;
  }
  :deep(.btn__ripple) {
    display: none;
  }
  .btn__spinner {
    animation-duration: 1.5s;
  }
}
</style>
