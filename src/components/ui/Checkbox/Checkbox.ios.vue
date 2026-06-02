<template>
  <label
    class="cb"
    :class="{
      'cb--disabled': disabled,
      'cb--checked': isChecked,
      'cb--indeterminate': indeterminate,
    }"
  >
    <span class="cb__box" aria-hidden="true">
      <svg
        v-if="indeterminate"
        width="14"
        height="14"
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
        width="14"
        height="14"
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
.cb {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: var(--text-body);
  color: var(--text);
}
.cb--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.cb__native {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}

.cb__box {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: var(--bg-elevated);
  box-shadow: inset 0 0 0 1.5px var(--separator-opaque, var(--separator));
  display: grid;
  place-items: center;
  color: transparent;
  transition:
    background-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    box-shadow 180ms var(--ease-apple),
    color 180ms var(--ease-apple);
}

.cb--checked .cb__box,
.cb--indeterminate .cb__box {
  background: var(--brand);
  box-shadow: inset 0 0 0 0 transparent;
  color: var(--text-on-brand);
}

.cb:hover:not(.cb--disabled) .cb__box {
  box-shadow: inset 0 0 0 1.5px var(--brand);
}
.cb:active:not(.cb--disabled) .cb__box {
  transform: scale(0.94);
}

.cb__label {
  line-height: 1.4;
}
</style>
