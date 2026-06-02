<template>
  <component
    :is="tag"
    ref="cardRef"
    :class="['card', `card--${variant}`, `card--pad-${padding}`, { 'card--clickable': clickable }]"
    :href="href"
    :type="tag === 'button' ? 'button' : undefined"
    @pointerdown="onPointerDown"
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
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'filled' | 'elevated' | 'outlined' | 'tonal' | 'glass'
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

const cardRef = ref<HTMLElement | null>(null)

const tag = computed(() => {
  if (props.href) return 'a'
  if (props.clickable) return 'button'
  return 'div'
})

function onClick(e: MouseEvent) {
  if (props.clickable || props.href) emit('click', e)
}

// M3 ripple — only fires on clickable cards
function onPointerDown(e: PointerEvent) {
  if (!(props.clickable || props.href)) return
  const target = cardRef.value
  if (!target) return
  const rect = target.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2
  const ripple = document.createElement('span')
  ripple.className = 'card__ripple'
  ripple.style.width = ripple.style.height = `${size}px`
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`
  target.appendChild(ripple)
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
}
</script>

<style scoped>
/* ===== Material 3 Card =====
 * M3 cards come in 3 main variants: filled, elevated, outlined.
 * Corner radius: 12px (M3 medium component shape).
 * Press state: ripple on clickable cards.
 */
.card {
  display: block;
  position: relative;
  width: 100%;
  text-align: left;
  text-decoration: none;
  color: inherit;
  font: inherit;
  border: none;
  border-radius: var(--radius-md);
  overflow: hidden;
  isolation: isolate;
  transition:
    background-color 200ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    box-shadow 200ms var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}

/* ---------- Variants (M3 spec) ---------- */
.card--filled {
  background: var(--surface-container-highest, var(--bg-elevated));
}

.card--elevated {
  background: var(--surface-container-low, var(--bg-elevated));
  box-shadow: var(--elev-1);
}

.card--outlined {
  background: var(--surface, transparent);
  box-shadow: 0 0 0 1px var(--border-subtle, var(--border)) inset;
}

.card--tonal {
  background: var(--brand-tint);
  color: var(--on-brand-tint, var(--brand));
}

/* Glass variant (Liquid Glass touch on Android too — useful for AI cards) */
.card--glass {
  background: var(--surface-container, var(--bg-elevated));
  box-shadow: var(--elev-1);
}

/* ---------- Padding ---------- */
.card--pad-none {
  padding: 0;
}
.card--pad-sm {
  padding: 12px;
}
.card--pad-md {
  padding: 16px;
}
.card--pad-lg {
  padding: 20px;
}

/* ---------- Sub-slots ---------- */
.card__media {
  display: block;
  overflow: hidden;
}
.card--pad-none .card__media {
  margin: 0;
  margin-bottom: 0;
}
.card--pad-sm .card__media {
  margin: -12px -12px 12px;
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
  font: var(--text-title-md);
  color: var(--text);
  margin: 0;
}
.card__header :deep(.card-subtitle) {
  font: var(--text-body-sm);
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.card__body {
  font: var(--text-body-md);
  color: var(--text);
}

.card__footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--separator);
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ---------- Clickable feedback ---------- */
.card--clickable {
  cursor: pointer;
}
.card--clickable.card--elevated:hover {
  box-shadow: var(--elev-2);
}
.card--clickable.card--filled:hover {
  background: var(--surface-container-high);
}
.card--clickable.card--outlined:hover {
  background: var(--surface-container-low);
}

/* M3 ripple */
:deep(.card__ripple) {
  position: absolute;
  border-radius: 50%;
  background: var(--brand);
  opacity: 0.12;
  transform: scale(0);
  animation: card-md-ripple 0.55s cubic-bezier(0.2, 0, 0, 1);
  pointer-events: none;
  z-index: 0;
}

@keyframes card-md-ripple {
  0% {
    transform: scale(0);
    opacity: 0.14;
  }
  60% {
    opacity: 0.12;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
  :deep(.card__ripple) {
    display: none;
  }
}
</style>
