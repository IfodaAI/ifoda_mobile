<template>
  <component
    :is="tag"
    ref="rowRef"
    :to="to"
    :href="href"
    :type="tag === 'button' ? 'button' : undefined"
    class="li"
    :class="[`li--${variant}`, { 'li--clickable': isClickable, 'li--no-border': noBorder }]"
    @pointerdown="onPointerDown"
    @click="onClick"
  >
    <div v-if="$slots.leading" class="li__leading">
      <slot name="leading" />
    </div>

    <div class="li__core">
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

    <span
      v-if="chevron && isClickable && !$slots.trailing && !trailingText"
      class="li__chevron"
      aria-hidden="true"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </span>
  </component>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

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

const rowRef = ref<HTMLElement | null>(null)
const isClickable = computed(() => !!props.to || !!props.href || true)

const tag = computed(() => {
  if (props.to) return 'router-link'
  if (props.href) return 'a'
  return 'button'
})

function onClick(e: MouseEvent) {
  emit('click', e)
}

// M3 ripple on press
function onPointerDown(e: PointerEvent) {
  if (!isClickable.value) return
  const target = rowRef.value
  if (!target) return
  const rect = target.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 1.6
  const ripple = document.createElement('span')
  ripple.className = 'li__ripple'
  ripple.style.width = ripple.style.height = `${size}px`
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`
  target.appendChild(ripple)
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
}
</script>

<style scoped>
.li {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  min-height: 56px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  text-align: left;
  color: inherit;
  font: inherit;
  text-decoration: none;
  cursor: default;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 180ms var(--ease-emphasized);
}
.li--clickable {
  cursor: pointer;
}
.li--clickable:hover {
  background: var(--surface-container-low);
}

.li:not(.li--no-border):not(.li--card)::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 0;
  bottom: 0;
  height: 1px;
  background: var(--separator);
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
}

.li__title {
  font: var(--text-body-lg);
  color: var(--text);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.li__subtitle {
  font: var(--text-body-md);
  color: var(--text-secondary);
  margin: 2px 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.li__trailing {
  display: flex;
  align-items: center;
  color: var(--text-secondary);
  font: var(--text-label-lg);
  flex-shrink: 0;
}

.li__chevron {
  display: grid;
  place-items: center;
  color: var(--text-tertiary);
  flex-shrink: 0;
  margin-right: -4px;
}

/* ---------- Variants ---------- */
.li--inset {
  padding-left: 72px;
}
.li--inset::after {
  left: 72px;
}

.li--card {
  background: var(--surface-container-low, var(--bg-elevated));
  border-radius: var(--radius-md);
  margin-bottom: 8px;
  min-height: 64px;
  padding: 12px 16px;
}
.li--card::after {
  content: none;
}

/* M3 ripple */
:deep(.li__ripple) {
  position: absolute;
  border-radius: 50%;
  background: var(--brand);
  opacity: 0.12;
  transform: scale(0);
  animation: li-md-ripple 0.55s cubic-bezier(0.2, 0, 0, 1);
  pointer-events: none;
  z-index: 0;
}
.li > * {
  position: relative;
  z-index: 1;
}

@keyframes li-md-ripple {
  0% {
    transform: scale(0);
    opacity: 0.14;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .li {
    transition: none;
  }
  :deep(.li__ripple) {
    display: none;
  }
}
</style>
