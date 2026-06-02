<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    class="sw"
    :class="{ 'sw--on': modelValue }"
    @click="toggle"
  >
    <span class="sw__track" aria-hidden="true">
      <span class="sw__thumb">
        <svg
          v-if="modelValue"
          class="sw__icon"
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
  opacity: 0.38;
  cursor: not-allowed;
}

/* M3 switch — taller track, larger thumb when on, outline when off */
.sw__track {
  position: relative;
  flex-shrink: 0;
  width: 52px;
  height: 32px;
  background: var(--surface-container-highest, #e3e8e2);
  border: 2px solid var(--border, #71796f);
  border-radius: var(--radius-pill);
  transition:
    background-color 220ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    border-color 220ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
  box-sizing: border-box;
}
.sw--on .sw__track {
  background: var(--brand);
  border-color: var(--brand);
}

.sw__thumb {
  position: absolute;
  top: 50%;
  left: 6px;
  width: 16px;
  height: 16px;
  display: grid;
  place-items: center;
  background: var(--text-tertiary, #71796f);
  border-radius: 50%;
  transform: translateY(-50%);
  transition:
    transform 280ms cubic-bezier(0.42, 0, 0.58, 1),
    width 220ms cubic-bezier(0.2, 0, 0, 1),
    height 220ms cubic-bezier(0.2, 0, 0, 1),
    left 280ms cubic-bezier(0.42, 0, 0.58, 1),
    background-color 220ms ease;
  color: var(--brand-contrast, #ffffff);
}
.sw--on .sw__thumb {
  width: 24px;
  height: 24px;
  left: 24px;
  background: var(--brand-contrast, #ffffff);
}

.sw:active:not(:disabled) .sw__thumb {
  width: 28px;
  height: 28px;
}

.sw__icon {
  width: 14px;
  height: 14px;
  color: var(--text-on-brand, #002111);
}

.sw__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}
</style>
