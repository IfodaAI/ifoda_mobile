<template>
  <div class="step" :class="{ 'step--disabled': disabled }">
    <button
      type="button"
      class="step__btn step__btn--minus"
      :disabled="disabled || atMin"
      :aria-label="`-${step}`"
      @click="dec"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
      >
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
    <span class="step__val" aria-live="polite">{{ formatted }}</span>
    <button
      type="button"
      class="step__btn step__btn--plus"
      :disabled="disabled || atMax"
      :aria-label="`+${step}`"
      @click="inc"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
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
    /** Optional unit / suffix shown after the number, e.g. "kg" */
    unit?: string
    /** Number of decimal places to show. */
    precision?: number
  }>(),
  {
    min: 0,
    max: Number.MAX_SAFE_INTEGER,
    step: 1,
    disabled: false,
    precision: 0,
  },
)

const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const atMin = computed(() => props.modelValue <= props.min)
const atMax = computed(() => props.modelValue >= props.max)

const formatted = computed(() => {
  const v = props.modelValue.toFixed(props.precision)
  return props.unit ? `${v} ${props.unit}` : v
})

function inc() {
  if (atMax.value) return
  emit('update:modelValue', Math.min(props.max, props.modelValue + props.step))
}
function dec() {
  if (atMin.value) return
  emit('update:modelValue', Math.max(props.min, props.modelValue - props.step))
}
</script>

<style scoped>
.step {
  display: inline-flex;
  align-items: stretch;
  background: var(--surface-container-high, rgba(120, 120, 128, 0.16));
  border-radius: var(--radius-pill);
  padding: 2px;
  gap: 2px;
}
.step--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.step__btn {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  background: var(--bg-elevated);
  border: none;
  color: var(--text);
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    opacity 150ms var(--ease-apple),
    transform 100ms var(--ease-apple);
}
.step__btn:active:not(:disabled) {
  opacity: 0.7;
  transform: scale(0.93);
}
.step__btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.step__val {
  min-width: 48px;
  padding: 0 4px;
  display: grid;
  place-items: center;
  font: var(--text-body);
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}
</style>
