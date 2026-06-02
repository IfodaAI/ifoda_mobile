<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div
        v-if="modelValue"
        class="sheet-root"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Sheet'"
      >
        <div class="sheet-backdrop" @click="onBackdrop" />

        <div
          class="sheet"
          :class="{ 'sheet--dragging': dragging, 'sheet--full': fullHeight }"
          :style="sheetStyle"
          @pointerdown="onDragStart"
          @pointermove="onDragMove"
          @pointerup="onDragEnd"
          @pointercancel="onDragEnd"
        >
          <div class="sheet__handle-area">
            <div class="sheet__handle" aria-hidden="true" />
          </div>

          <header v-if="title || $slots.header || showClose" class="sheet__header">
            <div class="sheet__title-wrap">
              <slot name="header">
                <h2 v-if="title" class="sheet__title">{{ title }}</h2>
                <p v-if="subtitle" class="sheet__subtitle">{{ subtitle }}</p>
              </slot>
            </div>
            <button
              v-if="showClose"
              type="button"
              class="sheet__close"
              aria-label="Yopish"
              @click="close"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path
                  d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.3 13.3a1 1 0 1 1-1.4 1.4L12 13.4l-2.9 2.9a1 1 0 0 1-1.4-1.4l2.9-2.9-2.9-2.9A1 1 0 0 1 9.1 7.7L12 10.6l2.9-2.9a1 1 0 0 1 1.4 1.4L13.4 12l2.9 2.9Z"
                />
              </svg>
            </button>
          </header>

          <div class="sheet__body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="sheet__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    subtitle?: string
    showClose?: boolean
    /** Allow dismiss by tapping the backdrop. */
    dismissible?: boolean
    /** Allow dismiss by dragging down. */
    swipeable?: boolean
    /** Render at ~95vh instead of intrinsic height. */
    fullHeight?: boolean
  }>(),
  {
    showClose: true,
    dismissible: true,
    swipeable: true,
    fullHeight: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const dragging = ref(false)
const dragY = ref(0)
const startY = ref(0)

const sheetStyle = computed(() => ({
  transform: dragging.value ? `translateY(${dragY.value}px)` : '',
}))

function close() {
  emit('update:modelValue', false)
  emit('close')
}

function onBackdrop() {
  if (props.dismissible) close()
}

// Lock body scroll while the sheet is open
watch(
  () => props.modelValue,
  (open) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = open ? 'hidden' : ''
  },
  { immediate: true },
)
onUnmounted(() => {
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})

// ---- Drag-to-dismiss ----
let activePointerId: number | null = null
function onDragStart(e: PointerEvent) {
  if (!props.swipeable) return
  // Only start drag from the handle area (top 24px)
  const target = e.target as HTMLElement
  if (!target.closest('.sheet__handle-area')) return
  activePointerId = e.pointerId
  startY.value = e.clientY
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onDragMove(e: PointerEvent) {
  if (!dragging.value || e.pointerId !== activePointerId) return
  const dy = e.clientY - startY.value
  dragY.value = Math.max(0, dy) // only allow dragging down
}
function onDragEnd(e: PointerEvent) {
  if (!dragging.value) return
  const threshold = 120
  if (dragY.value > threshold) {
    close()
  }
  dragging.value = false
  dragY.value = 0
  activePointerId = null
  try {
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  } catch {
    /* noop */
  }
}

// Escape to close
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue && props.dismissible) close()
}
watch(
  () => props.modelValue,
  (open) => {
    if (typeof window === 'undefined') return
    if (open) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  },
)
</script>

<style scoped>
.sheet-root {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sheet-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.sheet {
  position: relative;
  background: var(--bg-elevated);
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -10px 50px rgba(0, 0, 0, 0.2);
  max-height: 92vh;
  padding-bottom: var(--safe-bottom);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  touch-action: none;
  transition: transform 380ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  will-change: transform;
}

.sheet--full {
  height: 95vh;
}

.sheet--dragging {
  transition: none;
}

.sheet__handle-area {
  flex-shrink: 0;
  padding: 8px 0 4px;
  display: flex;
  justify-content: center;
  cursor: grab;
}
.sheet__handle-area:active {
  cursor: grabbing;
}

.sheet__handle {
  width: 36px;
  height: 5px;
  border-radius: 999px;
  background: var(--text-quaternary, rgba(60, 60, 67, 0.3));
  opacity: 0.6;
}

.sheet__header {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 14px 12px;
}

.sheet__title-wrap {
  flex: 1;
  min-width: 0;
}

.sheet__title {
  font: var(--text-title2, 600 22px/28px var(--font-display));
  color: var(--text);
  margin: 0;
  letter-spacing: -0.02em;
}

.sheet__subtitle {
  margin: 4px 0 0;
  font: var(--text-footnote, 400 13px/18px var(--font-sans));
  color: var(--text-tertiary);
}

.sheet__close {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  background: var(--surface-container-highest, rgba(120, 120, 128, 0.16));
  color: var(--text-tertiary);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 150ms var(--ease-apple);
}
.sheet__close:active {
  opacity: 0.6;
}

.sheet__body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 14px 20px;
  -webkit-overflow-scrolling: touch;
  touch-action: auto; /* allow scroll within body */
}

.sheet__footer {
  flex-shrink: 0;
  padding: 12px 14px calc(12px + var(--safe-bottom, 0px));
  border-top: 0.5px solid var(--separator);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* ---------- Transition ---------- */
.sheet-enter-active .sheet,
.sheet-leave-active .sheet {
  transition: transform 380ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.sheet-enter-from .sheet,
.sheet-leave-to .sheet {
  transform: translateY(100%);
}
.sheet-enter-active .sheet-backdrop,
.sheet-leave-active .sheet-backdrop {
  transition: opacity 280ms ease;
}
.sheet-enter-from .sheet-backdrop,
.sheet-leave-to .sheet-backdrop {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sheet-enter-active .sheet,
  .sheet-leave-active .sheet,
  .sheet {
    transition: none;
  }
}
</style>
