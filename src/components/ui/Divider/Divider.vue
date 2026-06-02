<template>
  <div
    :class="['div', `div--${orientation}`, { 'div--inset': inset }]"
    role="separator"
    :aria-orientation="orientation"
  >
    <span v-if="$slots.default" class="div__label"><slot /></span>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    /** Indent the divider by 16px (for use under leading icons in lists). */
    inset?: boolean
  }>(),
  {
    orientation: 'horizontal',
    inset: false,
  },
)
</script>

<style scoped>
.div--horizontal {
  width: 100%;
  height: 1px;
  background: var(--separator);
  margin: 8px 0;
  display: flex;
  align-items: center;
}
.div--horizontal.div--inset {
  margin-left: 16px;
}

.div--vertical {
  width: 1px;
  align-self: stretch;
  background: var(--separator);
  margin: 0 8px;
}

.div__label {
  position: relative;
  top: -0.5px;
  background: var(--bg);
  padding: 0 12px;
  margin-left: 16px;
  font: var(--text-caption, var(--text-label-md));
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}
</style>
