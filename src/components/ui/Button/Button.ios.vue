<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      { 'btn--block': block, 'btn--loading': loading, 'btn--icon-only': iconOnly },
    ]"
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
  font-weight: 600;
  letter-spacing: -0.02em;
  cursor: pointer;
  user-select: none;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  transition:
    opacity var(--dur-fast) var(--ease-apple),
    transform var(--dur-fast) var(--ease-apple),
    background-color var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-base) var(--ease-apple);
}

/* ---------- Sizes ---------- */
.btn--sm {
  height: 36px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  font-size: 15px;
  line-height: 20px;
}
.btn--md {
  height: 50px;
  padding: 0 22px;
  border-radius: var(--radius-md);
  font-size: 17px;
  line-height: 22px;
}
.btn--lg {
  height: 56px;
  padding: 0 26px;
  border-radius: var(--radius-md);
  font-size: 17px;
  line-height: 22px;
}
.btn--icon-only.btn--sm {
  width: 36px;
  padding: 0;
}
.btn--icon-only.btn--md {
  width: 50px;
  padding: 0;
}
.btn--icon-only.btn--lg {
  width: 56px;
  padding: 0;
}

.btn--block {
  width: 100%;
}

/* ---------- Press feedback (iOS HIG: opacity dip) ---------- */
.btn:active:not(:disabled) {
  opacity: 0.72;
  transform: scale(0.985);
}

.btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ---------- Primary: filled brand with vital gradient + inner highlight ---------- */
.btn--primary {
  background: linear-gradient(
    180deg,
    var(--brand-soft) 0%,
    var(--brand) 60%,
    var(--brand-hover) 100%
  );
  color: var(--text-on-brand);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 -1px 0 rgba(0, 0, 0, 0.1) inset,
    0 6px 18px -4px var(--brand-tint-strong),
    var(--shadow-sm);
}
.btn--primary::after {
  /* Top specular gloss — gives "lit" feel without going glossy-cheap */
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), transparent 45%);
  pointer-events: none;
  z-index: -1;
}

/* ---------- Secondary: glass material (Liquid Glass signature) ---------- */
.btn--secondary {
  background: var(--surface);
  color: var(--text);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-xs);
}

/* ---------- Tonal: brand-tinted, soft ---------- */
.btn--tonal {
  background: var(--brand-tint);
  color: var(--brand);
}

/* ---------- Ghost: text only ---------- */
.btn--ghost {
  background: transparent;
  color: var(--brand);
  padding-left: var(--space-2);
  padding-right: var(--space-2);
}
.btn--ghost:active:not(:disabled) {
  background: var(--brand-tint);
}

/* ---------- Danger: destructive (iOS red) ---------- */
.btn--danger {
  background: var(--danger);
  color: #ffffff;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.16) inset,
    var(--shadow-sm);
}

/* ---------- Content / loading ---------- */
.btn__content {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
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
  animation: btn-ios-spin 0.65s linear infinite;
  opacity: 0.9;
}

@keyframes btn-ios-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Reduce motion */
@media (prefers-reduced-motion: reduce) {
  .btn {
    transition: none;
  }
  .btn:active:not(:disabled) {
    transform: none;
  }
  .btn__spinner {
    animation-duration: 1.5s;
  }
}
</style>
