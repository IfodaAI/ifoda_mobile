<template>
  <label
    class="inp"
    :class="{ 'inp--focused': focused, 'inp--error': !!error, 'inp--disabled': disabled }"
  >
    <span v-if="label" class="inp__label">{{ label }}</span>

    <div class="inp__field">
      <span v-if="$slots.leading" class="inp__leading"><slot name="leading" /></span>

      <input
        ref="inputRef"
        :value="modelValue"
        :type="resolvedType"
        :placeholder="placeholder"
        :disabled="disabled"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        :name="name"
        class="inp__control"
        @input="onInput"
        @focus="focused = true"
        @blur="focused = false"
      />

      <button
        v-if="clearable && modelValue && !disabled"
        type="button"
        class="inp__clear"
        aria-label="Tozalash"
        @click="clear"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path
            d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.3 13.3a1 1 0 1 1-1.4 1.4L12 13.4l-2.9 2.9a1 1 0 0 1-1.4-1.4l2.9-2.9-2.9-2.9A1 1 0 0 1 9.1 7.7L12 10.6l2.9-2.9a1 1 0 0 1 1.4 1.4L13.4 12l2.9 2.9Z"
          />
        </svg>
      </button>

      <button
        v-if="type === 'password'"
        type="button"
        class="inp__pwd"
        :aria-label="showPwd ? 'Parolni yashirish' : 'Parolni ko\'rsatish'"
        @click="showPwd = !showPwd"
      >
        <svg
          v-if="!showPwd"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <svg
          v-else
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
          />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      </button>

      <span v-if="$slots.trailing" class="inp__trailing"><slot name="trailing" /></span>
    </div>

    <div v-if="error || helper" class="inp__msg" :class="{ 'inp__msg--err': !!error }">
      {{ error || helper }}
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
    type?: 'text' | 'password' | 'email' | 'tel' | 'number' | 'url'
    inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search'
    autocomplete?: string
    name?: string
    clearable?: boolean
  }>(),
  {
    type: 'text',
    disabled: false,
    clearable: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)
const showPwd = ref(false)

const resolvedType = computed(() => {
  if (props.type === 'password' && showPwd.value) return 'text'
  return props.type
})

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function clear() {
  emit('update:modelValue', '')
  inputRef.value?.focus()
}
</script>

<style scoped>
.inp {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.inp__label {
  font: var(--text-footnote);
  color: var(--text-secondary);
  margin-left: 2px;
  letter-spacing: -0.01em;
}

.inp__field {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 50px;
  padding: 0 14px;
  background: var(--surface);
  backdrop-filter: var(--glass-blur-thin);
  -webkit-backdrop-filter: var(--glass-blur-thin);
  border-radius: var(--radius-md);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-xs);
  transition:
    box-shadow 220ms var(--ease-apple),
    background-color 220ms var(--ease-apple);
}

.inp--focused .inp__field {
  box-shadow:
    0 0 0 1.5px var(--brand) inset,
    0 4px 14px -4px var(--brand-tint-strong);
  background: var(--bg-elevated);
}

.inp--error .inp__field {
  box-shadow:
    0 0 0 1.5px var(--danger) inset,
    0 4px 14px -4px rgba(255, 59, 48, 0.2);
}

.inp--disabled .inp__field {
  opacity: 0.5;
  pointer-events: none;
}

.inp__control {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font: var(--text-body);
  color: var(--text);
  caret-color: var(--brand);
  -webkit-tap-highlight-color: transparent;
}

.inp__control::placeholder {
  color: var(--text-quaternary);
}

.inp__control:disabled {
  color: var(--text-tertiary);
}

.inp__leading,
.inp__trailing {
  display: inline-flex;
  align-items: center;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.inp__clear,
.inp__pwd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-tertiary);
  padding: 4px;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;
  transition: color 150ms var(--ease-apple);
}
.inp__clear:active,
.inp__pwd:active {
  color: var(--text);
}

.inp__msg {
  font: var(--text-caption);
  color: var(--text-tertiary);
  margin-left: 4px;
  margin-top: 2px;
}
.inp__msg--err {
  color: var(--danger);
}
</style>
