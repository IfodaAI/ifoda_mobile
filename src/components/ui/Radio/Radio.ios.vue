<template>
  <label class="rd" :class="{ 'rd--disabled': disabled, 'rd--checked': checked }">
    <input
      type="radio"
      class="rd__native"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled"
      @change="onChange"
    />
    <span class="rd__indicator" aria-hidden="true">
      <svg
        v-if="checked"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
    <span v-if="$slots.default || label" class="rd__label"
      ><slot>{{ label }}</slot></span
    >
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | boolean | null
    value: string | number | boolean
    name?: string
    label?: string
    disabled?: boolean
  }>(),
  { disabled: false },
)

const emit = defineEmits<{ 'update:modelValue': [v: string | number | boolean] }>()

const checked = computed(() => props.modelValue === props.value)

function onChange() {
  emit('update:modelValue', props.value)
}
</script>

<style scoped>
/* iOS Settings-style radio: just a checkmark on the right, no circle outline */
.rd {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: var(--text-body);
  color: var(--text);
}
.rd--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.rd__native {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}

.rd__indicator {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  color: var(--brand);
  border-radius: 50%;
  transition: transform 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd--checked .rd__indicator {
  transform: scale(1);
}
.rd:not(.rd--checked) .rd__indicator {
  transform: scale(0.6);
  opacity: 0;
}

.rd__label {
  line-height: 1.4;
}
</style>
