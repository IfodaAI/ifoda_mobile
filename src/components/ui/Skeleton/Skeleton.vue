<template>
  <span
    class="skel"
    :class="[`skel--${variant}`, { 'skel--no-anim': !animate }]"
    :style="style"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    width?: string | number
    height?: string | number
    /** Shape preset. */
    variant?: 'text' | 'circle' | 'rect' | 'rounded'
    /** Disable the shimmer animation. */
    animate?: boolean
    /** Override border radius. */
    radius?: string | number
  }>(),
  {
    variant: 'rect',
    animate: true,
  },
)

function toCss(v?: string | number) {
  if (v == null) return undefined
  return typeof v === 'number' ? `${v}px` : v
}

const style = computed(() => {
  const radius =
    props.radius != null
      ? toCss(props.radius)
      : props.variant === 'circle'
        ? '50%'
        : props.variant === 'rounded'
          ? 'var(--radius-md)'
          : props.variant === 'text'
            ? '6px'
            : '8px'
  return {
    width: toCss(props.width) ?? (props.variant === 'text' ? '100%' : '100%'),
    height:
      toCss(props.height) ??
      (props.variant === 'text' ? '14px' : props.variant === 'circle' ? '40px' : '20px'),
    borderRadius: radius,
  }
})
</script>

<style scoped>
.skel {
  display: inline-block;
  background-color: var(--surface-container-high, rgba(120, 120, 128, 0.12));
  background-image: linear-gradient(
    90deg,
    transparent 0,
    var(--surface-container-low, rgba(255, 255, 255, 0.08)) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  background-repeat: no-repeat;
  animation: skel-shimmer 1.4s linear infinite;
  vertical-align: middle;
}

.skel--no-anim {
  animation: none;
  background-image: none;
}

@keyframes skel-shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skel {
    animation: none;
  }
}
</style>
