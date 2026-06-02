<template>
  <label class="rd" :class="{ 'rd--disabled': disabled, 'rd--checked': checked }">
    <span class="rd__hit">
      <span class="rd__state-layer" />
      <span class="rd__outer">
        <span class="rd__inner" />
      </span>
    </span>
    <input
      type="radio"
      class="rd__native"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled"
      @change="onChange"
    />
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
/* M3 Radio: 20×20 circle outline, primary dot inside when selected */
.rd {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: var(--text-body-lg);
  color: var(--text);
}
.rd--disabled {
  opacity: 0.38;
  cursor: not-allowed;
}
.rd__native {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}

.rd__hit {
  position: relative;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  margin: -8px;
}
.rd__state-layer {
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: var(--brand);
  opacity: 0;
  transition: opacity 200ms var(--ease-emphasized);
}
.rd:hover:not(.rd--disabled) .rd__state-layer {
  opacity: 0.08;
}
.rd:active:not(.rd--disabled) .rd__state-layer {
  opacity: 0.16;
}

.rd__outer {
  position: relative;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 2px var(--text-secondary);
  display: grid;
  place-items: center;
  transition: box-shadow 200ms var(--ease-emphasized);
}
.rd--checked .rd__outer {
  box-shadow: inset 0 0 0 2px var(--brand);
}

.rd__inner {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--brand);
  transform: scale(0);
  transition: transform 220ms var(--ease-emphasized);
}
.rd--checked .rd__inner {
  transform: scale(1);
}

.rd__label {
  line-height: 1.4;
}
</style>
