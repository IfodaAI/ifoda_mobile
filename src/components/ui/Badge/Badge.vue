<template>
  <span
    v-if="show"
    class="badge"
    :class="[
      `badge--${variant}`,
      `badge--${size}`,
      { 'badge--dot': dot, 'badge--floating': floating, 'badge--standalone': !floating },
    ]"
    :aria-label="ariaLabel"
  >
    <template v-if="!dot">
      <slot>{{ displayValue }}</slot>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Value to display. If number > max, shows "max+". Empty hides badge unless dot=true. */
    value?: number | string
    max?: number
    /** Just a colored dot, no text. */
    dot?: boolean
    /** Render as a positioned overlay over a parent (parent needs position:relative). */
    floating?: boolean
    variant?: 'brand' | 'danger' | 'warning' | 'success' | 'info' | 'neutral'
    size?: 'sm' | 'md' | 'lg'
    /** Force-show when value is 0 (default hides). */
    showZero?: boolean
    ariaLabel?: string
  }>(),
  {
    max: 99,
    dot: false,
    floating: false,
    variant: 'danger',
    size: 'md',
    showZero: false,
  },
)

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    if (props.value > props.max) return `${props.max}+`
    return String(props.value)
  }
  return props.value ?? ''
})

const show = computed(() => {
  if (props.dot) return true
  if (props.value === undefined || props.value === '') return false
  if (typeof props.value === 'number' && props.value === 0 && !props.showZero) return false
  return true
})
</script>

<style scoped>
.badge {
  display: inline-grid;
  place-items: center;
  font-family: var(--font-sans);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1;
  border-radius: var(--radius-pill);
  white-space: nowrap;
  box-sizing: border-box;
}

/* ---------- Standalone (inline) ---------- */
.badge--standalone.badge--sm {
  height: 16px;
  min-width: 16px;
  padding: 0 5px;
  font-size: 10px;
}
.badge--standalone.badge--md {
  height: 20px;
  min-width: 20px;
  padding: 0 6px;
  font-size: 11px;
}
.badge--standalone.badge--lg {
  height: 24px;
  min-width: 24px;
  padding: 0 8px;
  font-size: 12px;
}

/* ---------- Dot ---------- */
.badge--dot.badge--sm {
  width: 6px;
  height: 6px;
  padding: 0;
  min-width: 0;
}
.badge--dot.badge--md {
  width: 8px;
  height: 8px;
  padding: 0;
  min-width: 0;
}
.badge--dot.badge--lg {
  width: 10px;
  height: 10px;
  padding: 0;
  min-width: 0;
}

/* ---------- Floating (positioned over parent) ---------- */
.badge--floating {
  position: absolute;
  top: -4px;
  right: -4px;
  z-index: 1;
  box-shadow: 0 0 0 2px var(--bg-elevated);
}
.badge--floating.badge--dot {
  top: 0;
  right: 0;
}

/* ---------- Variants ---------- */
.badge--brand {
  background: var(--brand);
  color: var(--text-on-brand);
}
.badge--danger {
  background: var(--danger);
  color: #ffffff;
}
.badge--warning {
  background: var(--warning);
  color: #2a1a00;
}
.badge--success {
  background: var(--success);
  color: #ffffff;
}
.badge--info {
  background: var(--info);
  color: #ffffff;
}
.badge--neutral {
  background: var(--surface-container-high, rgba(120, 120, 128, 0.16));
  color: var(--text-secondary);
}
</style>
