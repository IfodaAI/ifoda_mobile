<template>
  <div class="step" :class="{ 'step--disabled': disabled }">
    <button
      type="button"
      class="step__btn"
      :disabled="disabled || atMin"
      :aria-label="`-${step}`"
      @click="dec"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
      >
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
    <span class="step__val" aria-live="polite">{{ formatted }}</span>
    <button
      type="button"
      class="step__btn"
      :disabled="disabled || atMax"
      :aria-label="`+${step}`"
      @click="inc"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    unit?: string
    precision?: number
  }>(),
  { min: 0, max: Number.MAX_SAFE_INTEGER, step: 1, disabled: false, precision: 0 },
)
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()
const atMin = computed(() => props.modelValue <= props.min)
const atMax = computed(() => props.modelValue >= props.max)
const formatted = computed(() => {
  const v = props.modelValue.toFixed(props.precision)
  return props.unit ? `${v} ${props.unit}` : v
})
function inc() {
  if (!atMax.value) emit('update:modelValue', Math.min(props.max, props.modelValue + props.step))
}
function dec() {
  if (!atMin.value) emit('update:modelValue', Math.max(props.min, props.modelValue - props.step))
}
</script>

<style scoped>
/* M3 button group style — two outlined icon buttons with shared shape */
.step {
  display: inline-flex;
  align-items: stretch;
  border-radius: var(--radius-pill);
  background: var(--surface-container-high);
  padding: 4px;
  gap: 4px;
}
.step--disabled {
  opacity: 0.38;
  pointer-events: none;
}

.step__btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: var(--brand);
  color: var(--text-on-brand);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 200ms var(--ease-emphasized),
    box-shadow 200ms var(--ease-emphasized);
  box-shadow: var(--elev-1);
}
.step__btn:hover:not(:disabled) {
  background: var(--brand-hover);
  box-shadow: var(--elev-2);
}
.step__btn:disabled {
  background: var(--surface-container-highest);
  color: var(--text-tertiary);
  box-shadow: none;
  cursor: not-allowed;
}

.step__val {
  min-width: 56px;
  padding: 0 8px;
  display: grid;
  place-items: center;
  font: var(--text-title-md);
  color: var(--text);
  white-space: nowrap;
}
</style>
