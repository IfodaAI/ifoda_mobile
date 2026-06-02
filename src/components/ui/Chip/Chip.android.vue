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
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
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
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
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
    variant: 'outlined',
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
/* ===== M3 Chips (filter / assist / input) =====
 * Default M3 chip is OUTLINED with 8px radius.
 * Selected state fills with primary-container.
 */
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  border: none;
  background: var(--surface);
  border-radius: var(--radius-sm); /* 8px M3 spec */
  font-family: var(--font-sans);
  font-weight: 500;
  letter-spacing: 0.1px;
  color: var(--text-secondary);
  cursor: default;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 200ms var(--ease-emphasized),
    box-shadow 200ms var(--ease-emphasized),
    color 200ms var(--ease-emphasized);
}
.chip--clickable {
  cursor: pointer;
}

/* ---------- Sizes ---------- */
.chip--sm {
  height: 28px;
  font-size: 12px;
  padding: 0 12px;
  gap: 6px;
}
.chip--md {
  height: 32px;
  font-size: 14px;
  padding: 0 16px;
}

/* ---------- Variants ---------- */
.chip--filled {
  background: var(--surface-container-high);
  color: var(--text);
}
.chip--tonal {
  background: var(--brand-tint);
  color: var(--on-brand-tint, var(--brand));
}
.chip--outlined {
  background: transparent;
  box-shadow: inset 0 0 0 1px var(--border-subtle, var(--border));
  color: var(--text);
}
.chip--ghost {
  background: transparent;
  color: var(--text-secondary);
}

/* ---------- Selected (M3: fill with primary-container + checkmark) ---------- */
.chip--selected {
  background: var(--brand-tint-strong);
  color: var(--on-brand-tint, var(--brand));
  box-shadow: none;
}
.chip--outlined.chip--selected {
  box-shadow: none;
}

.chip--clickable:hover:not(:disabled) {
  background: var(--surface-container-high);
}
.chip--clickable:active:not(:disabled) {
  background: var(--brand-tint);
}
.chip--selected.chip--clickable:hover:not(:disabled) {
  background: var(--brand-tint-strong);
  filter: brightness(0.96);
}

.chip:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.chip__leading {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-left: -4px;
}
.chip--sm .chip__leading {
  margin-left: -2px;
}

.chip__label {
  white-space: nowrap;
}

.chip__remove {
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: currentColor;
  opacity: 0.7;
  cursor: pointer;
  margin-right: -8px;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 150ms ease;
}
.chip__remove:hover {
  background: rgba(0, 0, 0, 0.08);
  opacity: 1;
}
.chip__remove:active {
  background: rgba(0, 0, 0, 0.14);
}

@media (prefers-reduced-motion: reduce) {
  .chip {
    transition: none;
  }
}
</style>
