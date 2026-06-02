<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="tag === 'button' ? 'button' : undefined"
    class="li"
    :class="[`li--${variant}`, { 'li--clickable': isClickable, 'li--no-border': noBorder }]"
    @click="onClick"
  >
    <div v-if="$slots.leading" class="li__leading">
      <slot name="leading" />
    </div>

    <div class="li__core">
      <div class="li__text">
        <div v-if="title || $slots.title" class="li__title">
          <slot name="title">{{ title }}</slot>
        </div>
        <div v-if="subtitle || $slots.subtitle" class="li__subtitle">
          <slot name="subtitle">{{ subtitle }}</slot>
        </div>
      </div>

      <div v-if="$slots.trailing || trailingText" class="li__trailing">
        <slot name="trailing">
          <span v-if="trailingText" class="li__trailing-text">{{ trailingText }}</span>
        </slot>
      </div>

      <span v-if="chevron && isClickable" class="li__chevron" aria-hidden="true">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </span>
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    trailingText?: string
    variant?: 'plain' | 'inset' | 'card'
    to?: string | object
    href?: string
    chevron?: boolean
    noBorder?: boolean
  }>(),
  {
    variant: 'plain',
    chevron: true,
    noBorder: false,
  },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const isClickable = computed(() => !!props.to || !!props.href || !!emit)

const tag = computed(() => {
  if (props.to) return 'router-link'
  if (props.href) return 'a'
  return 'button'
})

function onClick(e: MouseEvent) {
  emit('click', e)
}
</script>

<style scoped>
.li {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 16px;
  background: var(--bg-elevated);
  border: none;
  text-align: left;
  color: inherit;
  font: inherit;
  text-decoration: none;
  cursor: default;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 120ms ease;
}
.li--clickable {
  cursor: pointer;
}
.li--clickable:active {
  background: var(--surface-container-high, rgba(120, 120, 128, 0.1));
}

.li__leading {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  color: var(--text-secondary);
}

.li__core {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  position: relative;
}

/* Hairline separator beneath each row except the last in a group */
.li:not(.li--no-border) .li__core::after {
  content: '';
  position: absolute;
  left: 0;
  right: -16px;
  bottom: -11px;
  height: 0.5px;
  background: var(--separator);
}

.li__text {
  flex: 1;
  min-width: 0;
}

.li__title {
  font: var(--text-body);
  color: var(--text);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.li__subtitle {
  font: var(--text-footnote);
  color: var(--text-tertiary);
  margin: 2px 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.li__trailing {
  display: flex;
  align-items: center;
  color: var(--text-tertiary);
  font-size: 15px;
  flex-shrink: 0;
}
.li__trailing-text {
  white-space: nowrap;
}

.li__chevron {
  display: grid;
  place-items: center;
  color: var(--text-quaternary);
  flex-shrink: 0;
  margin-right: -4px;
}

/* ---------- Variants ---------- */
.li--inset {
  padding-left: 56px; /* aligns with text under leading icon */
}

.li--card {
  background: var(--bg-elevated);
  border-radius: var(--radius-md);
  margin-bottom: 8px;
  padding: 14px 16px;
}
.li--card .li__core::after {
  content: none;
}
</style>
