<template>
  <component
    :is="tag"
    :class="['card', `card--${variant}`, `card--pad-${padding}`, { 'card--clickable': clickable }]"
    :href="href"
    :type="tag === 'button' ? 'button' : undefined"
    @click="onClick"
  >
    <div v-if="$slots.media" class="card__media">
      <slot name="media" />
    </div>

    <div v-if="$slots.header" class="card__header">
      <slot name="header" />
    </div>

    <div v-if="$slots.default" class="card__body">
      <slot />
    </div>

    <div v-if="$slots.footer" class="card__footer">
      <slot name="footer" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'filled' | 'glass' | 'elevated' | 'outlined' | 'tonal'
    padding?: 'none' | 'sm' | 'md' | 'lg'
    clickable?: boolean
    href?: string
  }>(),
  {
    variant: 'filled',
    padding: 'md',
    clickable: false,
  },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const tag = computed(() => {
  if (props.href) return 'a'
  if (props.clickable) return 'button'
  return 'div'
})

function onClick(e: MouseEvent) {
  if (props.clickable || props.href) emit('click', e)
}
</script>

<style scoped>
.card {
  display: block;
  position: relative;
  width: 100%;
  text-align: left;
  text-decoration: none;
  color: inherit;
  font: inherit;
  border: none;
  border-radius: var(--radius-lg);
  overflow: hidden;
  isolation: isolate;
  transition:
    transform 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    box-shadow 220ms var(--ease-apple),
    background-color 220ms var(--ease-apple);
  -webkit-tap-highlight-color: transparent;
}

/* ---------- Variants ---------- */
.card--filled {
  background: var(--bg-elevated);
  box-shadow: 0 0 0 0.5px var(--separator);
}

.card--glass {
  background: var(--surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-sm);
}

.card--elevated {
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
}

.card--outlined {
  background: transparent;
  box-shadow: 0 0 0 1px var(--separator);
}

.card--tonal {
  background: var(--brand-tint);
  color: var(--brand);
}

/* ---------- Padding ---------- */
.card--pad-none {
  padding: 0;
}
.card--pad-sm {
  padding: 12px 14px;
}
.card--pad-md {
  padding: 16px;
}
.card--pad-lg {
  padding: 20px;
}

/* ---------- Sub-slots ---------- */
.card__media {
  margin: calc(var(--_pad, 0px) * -1);
  margin-bottom: 12px;
  display: block;
  overflow: hidden;
}
.card--pad-none .card__media {
  margin: 0;
  margin-bottom: 0;
}
.card--pad-sm .card__media {
  margin: -12px -14px 12px;
}
.card--pad-md .card__media {
  margin: -16px -16px 14px;
}
.card--pad-lg .card__media {
  margin: -20px -20px 16px;
}

.card__media :deep(img),
.card__media :deep(picture > img) {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.card__header {
  margin-bottom: 8px;
}
.card__header :deep(.card-title) {
  font: var(--text-headline);
  color: var(--text);
  margin: 0;
}
.card__header :deep(.card-subtitle) {
  font: var(--text-footnote);
  color: var(--text-tertiary);
  margin: 2px 0 0;
}

.card__body {
  font: var(--text-body);
  color: var(--text);
}

.card__footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 0.5px solid var(--separator);
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ---------- Clickable feedback (iOS HIG: subtle opacity + scale) ---------- */
.card--clickable {
  cursor: pointer;
}
.card--clickable:active {
  transform: scale(0.985);
  opacity: 0.84;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
  .card--clickable:active {
    transform: none;
  }
}
</style>
