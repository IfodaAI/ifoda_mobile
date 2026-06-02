<template>
  <component
    :is="tag"
    :type="tag === 'button' ? 'button' : undefined"
    :aria-pressed="selectable ? selected : undefined"
    class="chip"
    :class="[
      `chip--${variant}`,
      `chip--${size}`,
      { 'chip--selected': selected, 'chip--clickable': isClickable, 'chip--removable': removable },
    ]"
    @click="onClick"
  >
    <span v-if="$slots.leading || selected" class="chip__leading">
      <slot name="leading">
        <svg
          v-if="selected"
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
      </slot>
    </span>

    <span class="chip__label"><slot /></span>

    <button
      v-if="removable"
      type="button"
      class="chip__remove"
      aria-label="O'chirish"
      @click.stop="$emit('remove')"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"
        />
      </svg>
    </button>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'filled' | 'tonal' | 'outlined' | 'ghost'
    size?: 'sm' | 'md'
    selected?: boolean
    selectable?: boolean
    removable?: boolean
    disabled?: boolean
  }>(),
  {
    variant: 'tonal',
    size: 'md',
    selected: false,
    selectable: false,
    removable: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
  remove: []
  'update:selected': [value: boolean]
}>()

const isClickable = computed(() => props.selectable || !!emit)
const tag = computed(() => (isClickable.value ? 'button' : 'span'))

function onClick(e: MouseEvent) {
  if (props.disabled) return
  if (props.selectable) emit('update:selected', !props.selected)
  emit('click', e)
}
</script>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  border: none;
  background: transparent;
  border-radius: var(--radius-pill);
  font-family: var(--font-sans);
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text);
  cursor: default;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 200ms var(--ease-apple),
    color 200ms var(--ease-apple),
    box-shadow 200ms var(--ease-apple);
}
.chip--clickable {
  cursor: pointer;
}

/* ---------- Sizes ---------- */
.chip--sm {
  height: 28px;
  font-size: 13px;
  padding: 0 10px;
}
.chip--md {
  height: 32px;
  font-size: 14px;
  padding: 0 12px;
}

/* ---------- Variants ---------- */
.chip--filled {
  background: var(--surface-container-high, rgba(120, 120, 128, 0.12));
  color: var(--text);
}
.chip--tonal {
  background: var(--brand-tint);
  color: var(--brand);
}
.chip--outlined {
  box-shadow: inset 0 0 0 1px var(--separator);
  color: var(--text);
}
.chip--ghost {
  color: var(--text-secondary);
}

/* ---------- Selected ---------- */
.chip--selected {
  background: var(--brand);
  color: var(--text-on-brand);
  box-shadow: 0 4px 12px -4px var(--brand-tint-strong);
}
.chip--selected.chip--outlined {
  background: var(--brand);
  box-shadow: 0 0 0 0 transparent;
}

.chip--clickable:active:not(:disabled) {
  opacity: 0.74;
  transform: scale(0.97);
}

.chip:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.chip__leading {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.chip__label {
  white-space: nowrap;
}

.chip__remove {
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: currentColor;
  opacity: 0.6;
  cursor: pointer;
  margin-right: -4px;
  -webkit-tap-highlight-color: transparent;
}
.chip__remove:hover,
.chip__remove:active {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .chip {
    transition: none;
  }
  .chip--clickable:active {
    transform: none;
  }
}
</style>
