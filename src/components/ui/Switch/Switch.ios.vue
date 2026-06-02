<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    class="sw"
    :class="{ 'sw--on': modelValue, 'sw--off': !modelValue }"
    @click="toggle"
  >
    <span class="sw__track" aria-hidden="true">
      <span class="sw__thumb" />
    </span>
    <span v-if="$slots.default" class="sw__label"><slot /></span>
  </button>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean
    disabled?: boolean
  }>(),
  { disabled: false },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<style scoped>
.sw {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: inherit;
  color: inherit;
}
.sw:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.sw__track {
  position: relative;
  flex-shrink: 0;
  width: 51px;
  height: 31px;
  background: var(--separator-opaque, #c6c6c8);
  border-radius: var(--radius-pill);
  transition: background-color 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.sw--on .sw__track {
  background: var(--brand);
}

.sw__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 27px;
  height: 27px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow:
    0 3px 8px rgba(0, 0, 0, 0.15),
    0 1px 2px rgba(0, 0, 0, 0.12);
  transition: transform 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.sw--on .sw__thumb {
  transform: translateX(20px);
}

.sw:active:not(:disabled) .sw__thumb {
  /* iOS subtle elongation on press */
  width: 32px;
}
.sw--on:active:not(:disabled) .sw__thumb {
  transform: translateX(15px);
}

.sw__label {
  font-size: 17px;
  font-weight: 400;
  color: var(--text);
}
</style>
