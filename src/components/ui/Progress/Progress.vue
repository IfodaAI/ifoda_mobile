<template>
  <div
    class="pr"
    :class="[`pr--${variant}`, { 'pr--indeterminate': indeterminate }]"
    role="progressbar"
    :aria-valuenow="indeterminate ? undefined : clamped"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <span class="pr__track" />
    <span class="pr__bar" :style="indeterminate ? undefined : { width: `${clamped}%` }" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value?: number
    indeterminate?: boolean
    variant?: 'brand' | 'success' | 'warning' | 'danger'
  }>(),
  {
    value: 0,
    indeterminate: false,
    variant: 'brand',
  },
)

const clamped = computed(() => Math.max(0, Math.min(100, props.value ?? 0)))
</script>

<style scoped>
.pr {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  overflow: hidden;
  background: transparent;
}

.pr__track {
  position: absolute;
  inset: 0;
  background: var(--surface-container-high, rgba(120, 120, 128, 0.16));
  border-radius: inherit;
}

.pr__bar {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  background: var(--brand);
  border-radius: inherit;
  transition: width 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

.pr--brand .pr__bar {
  background: var(--brand);
}
.pr--success .pr__bar {
  background: var(--success);
}
.pr--warning .pr__bar {
  background: var(--warning);
}
.pr--danger .pr__bar {
  background: var(--danger);
}

.pr--indeterminate .pr__bar {
  width: 40%;
  animation: pr-loop 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes pr-loop {
  0% {
    transform: translateX(-100%);
  }
  60% {
    transform: translateX(180%);
  }
  100% {
    transform: translateX(180%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pr--indeterminate .pr__bar {
    animation-duration: 3s;
  }
}
</style>
