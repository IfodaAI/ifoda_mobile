<template>
  <label
    class="cb"
    :class="{
      'cb--disabled': disabled,
      'cb--checked': isChecked,
      'cb--indeterminate': indeterminate,
    }"
  >
    <span class="cb__hit">
      <span class="cb__state-layer" />
      <span class="cb__box" aria-hidden="true">
        <svg
          v-if="indeterminate"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3.2"
          stroke-linecap="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <svg
          v-else-if="isChecked"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
    </span>
    <input
      type="checkbox"
      class="cb__native"
      :checked="modelValue"
      :disabled="disabled"
      @change="onChange"
    />
    <span v-if="$slots.default || label" class="cb__label"
      ><slot>{{ label }}</slot></span
    >
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    label?: string
    disabled?: boolean
    indeterminate?: boolean
  }>(),
  { modelValue: false, disabled: false, indeterminate: false },
)
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
const isChecked = computed(() => props.modelValue && !props.indeterminate)
function onChange(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).checked)
}
</script>

<style scoped>
/* M3 Checkbox: 18×18 square, 2px outline, primary fill when checked */
.cb {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: var(--text-body-lg);
  color: var(--text);
}
.cb--disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.cb__native {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}

.cb__hit {
  position: relative;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  margin: -8px;
}
.cb__state-layer {
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: var(--brand);
  opacity: 0;
  transition: opacity 200ms var(--ease-emphasized);
}
.cb:hover:not(.cb--disabled) .cb__state-layer {
  opacity: 0.08;
}
.cb:active:not(.cb--disabled) .cb__state-layer {
  opacity: 0.16;
}

.cb__box {
  position: relative;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 2px;
  background: transparent;
  box-shadow: inset 0 0 0 2px var(--text-secondary);
  display: grid;
  place-items: center;
  color: transparent;
  transition:
    background-color 200ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    box-shadow 200ms var(--ease-emphasized),
    color 200ms var(--ease-emphasized);
}

.cb--checked .cb__box,
.cb--indeterminate .cb__box {
  background: var(--brand);
  box-shadow: inset 0 0 0 0 transparent;
  color: var(--text-on-brand);
}

.cb__label {
  line-height: 1.4;
}
</style>
