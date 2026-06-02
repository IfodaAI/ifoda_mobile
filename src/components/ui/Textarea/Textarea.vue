<template>
  <label
    class="ta"
    :class="{ 'ta--focused': focused, 'ta--error': !!error, 'ta--disabled': disabled }"
  >
    <span v-if="label" class="ta__label">{{ label }}</span>

    <div class="ta__field">
      <textarea
        ref="taRef"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :rows="rows"
        :maxlength="maxlength"
        :autocomplete="autocomplete"
        class="ta__control"
        @input="onInput"
        @focus="focused = true"
        @blur="focused = false"
      />
    </div>

    <div v-if="error || helper || showCounter" class="ta__msg" :class="{ 'ta__msg--err': !!error }">
      <span>{{ error || helper }}</span>
      <span v-if="showCounter" class="ta__count"
        >{{ modelValue.length }}{{ maxlength ? `/${maxlength}` : '' }}</span
      >
    </div>
  </label>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    placeholder?: string
    helper?: string
    error?: string
    disabled?: boolean
    rows?: number
    maxlength?: number
    autocomplete?: string
    showCounter?: boolean
  }>(),
  {
    rows: 4,
    disabled: false,
    showCounter: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const taRef = ref<HTMLTextAreaElement | null>(null)
const focused = ref(false)

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLTextAreaElement).value)
}
</script>

<style scoped>
.ta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.ta__label {
  font: var(--text-footnote, var(--text-label-md));
  color: var(--text-secondary);
  margin-left: 2px;
}

.ta__field {
  position: relative;
  background: var(--surface);
  backdrop-filter: var(--glass-blur-thin);
  -webkit-backdrop-filter: var(--glass-blur-thin);
  border-radius: var(--radius-md);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-xs);
  transition:
    box-shadow 200ms var(--ease-apple),
    background-color 200ms var(--ease-apple);
}
.ta--focused .ta__field {
  box-shadow:
    0 0 0 1.5px var(--brand) inset,
    0 4px 14px -4px var(--brand-tint-strong);
  background: var(--bg-elevated);
}
.ta--error .ta__field {
  box-shadow: 0 0 0 1.5px var(--danger) inset;
}
.ta--disabled .ta__field {
  opacity: 0.5;
  pointer-events: none;
}

.ta__control {
  width: 100%;
  min-height: 80px;
  padding: 12px 14px;
  border: none;
  outline: none;
  background: transparent;
  font: var(--text-body, var(--text-body-lg));
  color: var(--text);
  caret-color: var(--brand);
  resize: vertical;
  -webkit-tap-highlight-color: transparent;
}
.ta__control::placeholder {
  color: var(--text-quaternary, var(--text-tertiary));
}

.ta__msg {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font: var(--text-caption, var(--text-label-md));
  color: var(--text-tertiary);
  margin-left: 4px;
}
.ta__msg--err {
  color: var(--danger);
}
.ta__count {
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
</style>
