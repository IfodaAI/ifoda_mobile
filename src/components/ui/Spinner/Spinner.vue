<template>
  <span
    class="sp"
    :class="[`sp--${size}`, `sp--${color}`]"
    :style="customStyle"
    role="status"
    :aria-label="ariaLabel"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: 'xs' | 'sm' | 'md' | 'lg' | number
    color?: 'brand' | 'on-brand' | 'muted'
    ariaLabel?: string
  }>(),
  {
    size: 'md',
    color: 'brand',
    ariaLabel: 'Yuklanmoqda',
  },
)

const customStyle = computed(() => {
  if (typeof props.size === 'number') {
    return {
      width: `${props.size}px`,
      height: `${props.size}px`,
      borderWidth: `${Math.max(1.5, props.size / 10)}px`,
    }
  }
  return undefined
})
</script>

<style scoped>
.sp {
  display: inline-block;
  border-radius: 50%;
  border-style: solid;
  border-top-color: transparent !important;
  animation: sp-spin 0.7s linear infinite;
  vertical-align: middle;
}

.sp--xs {
  width: 14px;
  height: 14px;
  border-width: 1.5px;
}
.sp--sm {
  width: 18px;
  height: 18px;
  border-width: 2px;
}
.sp--md {
  width: 24px;
  height: 24px;
  border-width: 2.5px;
}
.sp--lg {
  width: 36px;
  height: 36px;
  border-width: 3px;
}

.sp--brand {
  border-color: var(--brand);
}
.sp--on-brand {
  border-color: var(--text-on-brand);
}
.sp--muted {
  border-color: var(--text-tertiary);
}

@keyframes sp-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sp {
    animation-duration: 1.6s;
  }
}
</style>
