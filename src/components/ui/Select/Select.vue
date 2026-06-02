<template>
  <label class="sel" :class="{ 'sel--disabled': disabled, 'sel--error': !!error }">
    <span v-if="label" class="sel__label">{{ label }}</span>

    <button type="button" class="sel__trigger" :disabled="disabled" @click="open = true">
      <span v-if="$slots.leading" class="sel__leading"><slot name="leading" /></span>
      <span class="sel__value" :class="{ 'sel__value--placeholder': !displayValue }">
        {{ displayValue || placeholder }}
      </span>
      <svg
        class="sel__caret"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <div v-if="error || helper" class="sel__msg" :class="{ 'sel__msg--err': !!error }">
      {{ error || helper }}
    </div>

    <Sheet v-model="open" :title="label || placeholder">
      <div class="sel__opt-list">
        <button
          v-for="opt in options"
          :key="String(opt.value)"
          type="button"
          class="sel__opt"
          :class="{ 'sel__opt--selected': isSelected(opt.value) }"
          @click="pick(opt.value)"
        >
          <span class="sel__opt-label">{{ opt.label }}</span>
          <svg
            v-if="isSelected(opt.value)"
            class="sel__opt-check"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
      <template v-if="multiple" #footer>
        <slot name="actions">
          <button class="sel__done" @click="open = false">Tayyor</button>
        </slot>
      </template>
    </Sheet>
  </label>
</template>

<script setup lang="ts" generic="T extends string | number">
import { computed, ref } from 'vue'
import { Sheet } from '../Sheet'

interface Option {
  label: string
  value: T
}

const props = withDefaults(
  defineProps<{
    modelValue: T | T[] | null
    options: Option[]
    label?: string
    placeholder?: string
    helper?: string
    error?: string
    disabled?: boolean
    multiple?: boolean
  }>(),
  {
    placeholder: 'Tanlang',
    disabled: false,
    multiple: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: T | T[] | null]
}>()

const open = ref(false)

const displayValue = computed(() => {
  if (props.multiple) {
    const arr = (props.modelValue as T[] | null) ?? []
    if (!arr.length) return ''
    const labels = arr.map((v) => props.options.find((o) => o.value === v)?.label).filter(Boolean)
    return labels.length > 2 ? `${labels.length} tanlandi` : labels.join(', ')
  }
  return props.options.find((o) => o.value === props.modelValue)?.label ?? ''
})

function isSelected(v: T) {
  if (props.multiple) {
    return ((props.modelValue as T[] | null) ?? []).includes(v)
  }
  return props.modelValue === v
}

function pick(v: T) {
  if (props.multiple) {
    const arr = [...((props.modelValue as T[] | null) ?? [])]
    const i = arr.indexOf(v)
    if (i >= 0) arr.splice(i, 1)
    else arr.push(v)
    emit('update:modelValue', arr)
  } else {
    emit('update:modelValue', v)
    open.value = false
  }
}
</script>

<style scoped>
.sel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}
.sel--disabled {
  opacity: 0.5;
  pointer-events: none;
}

.sel__label {
  font: var(--text-footnote, var(--text-label-md));
  color: var(--text-secondary);
  margin-left: 2px;
}

.sel__trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 50px;
  padding: 0 14px;
  background: var(--surface);
  backdrop-filter: var(--glass-blur-thin);
  -webkit-backdrop-filter: var(--glass-blur-thin);
  border: none;
  border-radius: var(--radius-md);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-xs);
  cursor: pointer;
  color: var(--text);
  -webkit-tap-highlight-color: transparent;
  text-align: left;
  font: var(--text-body);
  transition: box-shadow 200ms var(--ease-apple);
}
.sel__trigger:active {
  box-shadow: 0 0 0 1.5px var(--brand) inset;
}
.sel--error .sel__trigger {
  box-shadow: 0 0 0 1.5px var(--danger) inset;
}

.sel__leading {
  color: var(--text-tertiary);
  display: inline-flex;
  align-items: center;
}
.sel__value {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sel__value--placeholder {
  color: var(--text-tertiary);
}
.sel__caret {
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.sel__msg {
  font: var(--text-caption, var(--text-label-md));
  color: var(--text-tertiary);
  margin-left: 4px;
}
.sel__msg--err {
  color: var(--danger);
}

/* Option list inside Sheet */
.sel__opt-list {
  display: flex;
  flex-direction: column;
  padding-bottom: 12px;
}
.sel__opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 4px;
  border: none;
  background: transparent;
  text-align: left;
  font: var(--text-body, var(--text-body-lg));
  color: var(--text);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  border-bottom: 0.5px solid var(--separator);
}
.sel__opt:active {
  background: var(--brand-tint);
}
.sel__opt:last-child {
  border-bottom: none;
}
.sel__opt--selected .sel__opt-label {
  color: var(--brand);
  font-weight: 600;
}
.sel__opt-check {
  color: var(--brand);
}

.sel__done {
  width: 100%;
  padding: 14px;
  background: var(--brand);
  color: var(--text-on-brand);
  border: none;
  border-radius: var(--radius-md);
  font: var(--text-headline, var(--text-label-lg));
  font-weight: 600;
  cursor: pointer;
}
</style>
