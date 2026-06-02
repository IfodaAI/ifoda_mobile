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
        <div class="sheet-scrim" @click="onBackdrop" />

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
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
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
    dismissible?: boolean
    swipeable?: boolean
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

let activePointerId: number | null = null
function onDragStart(e: PointerEvent) {
  if (!props.swipeable) return
  const target = e.target as HTMLElement
  if (!target.closest('.sheet__handle-area')) return
  activePointerId = e.pointerId
  startY.value = e.clientY
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onDragMove(e: PointerEvent) {
  if (!dragging.value || e.pointerId !== activePointerId) return
  dragY.value = Math.max(0, e.clientY - startY.value)
}
function onDragEnd(e: PointerEvent) {
  if (!dragging.value) return
  if (dragY.value > 120) close()
  dragging.value = false
  dragY.value = 0
  activePointerId = null
  try {
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  } catch {
    /* noop */
  }
}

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
/* ===== Material 3 Bottom Sheet =====
 * M3 spec: 28px top corner radius, solid scrim (no blur), left-aligned header,
 * surface-container-low background, M3 emphasized motion (slower, deliberate).
 */
.sheet-root {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sheet-scrim {
  /* M3 standard scrim: solid black at 32% — no blur */
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.32);
}

.sheet {
  position: relative;
  background: var(--surface-container-low, var(--bg-elevated));
  border-radius: 28px 28px 0 0;
  box-shadow: var(--elev-3, 0 4px 8px rgba(0, 0, 0, 0.15));
  max-height: 92vh;
  padding-bottom: var(--safe-bottom);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  touch-action: none;
  transition: transform 500ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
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
  padding: 16px 0 4px;
  display: flex;
  justify-content: center;
  cursor: grab;
}
.sheet__handle-area:active {
  cursor: grabbing;
}

.sheet__handle {
  width: 32px;
  height: 4px;
  border-radius: 999px;
  background: var(--text-quaternary, var(--border-subtle));
}

.sheet__header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 14px 16px;
  /* M3 left-aligned title */
  text-align: left;
}

.sheet__title-wrap {
  flex: 1;
  min-width: 0;
}

.sheet__title {
  /* M3 headline-small */
  font-family: var(--font-display);
  font-size: 24px;
  line-height: 32px;
  font-weight: 500;
  color: var(--text);
  margin: 0;
}

.sheet__subtitle {
  margin: 4px 0 0;
  font: var(--text-body-md, 400 14px/20px var(--font-sans));
  color: var(--text-secondary);
}

.sheet__close {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: transparent;
  color: var(--text-secondary);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 200ms var(--ease-emphasized);
}
.sheet__close:hover {
  background: var(--surface-container-high);
}
.sheet__close:active {
  background: var(--brand-tint);
  color: var(--brand);
}

.sheet__body {
  flex: 1;
  overflow-y: auto;
  padding: 0 14px 24px;
  -webkit-overflow-scrolling: touch;
  touch-action: auto;
  color: var(--text);
}

.sheet__footer {
  flex-shrink: 0;
  padding: 16px 14px calc(16px + var(--safe-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* ---------- Transition (M3 emphasized) ---------- */
.sheet-enter-active .sheet,
.sheet-leave-active .sheet {
  transition: transform 500ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1));
}
.sheet-enter-from .sheet,
.sheet-leave-to .sheet {
  transform: translateY(100%);
}
.sheet-enter-active .sheet-scrim,
.sheet-leave-active .sheet-scrim {
  transition: opacity 300ms var(--ease-emphasized);
}
.sheet-enter-from .sheet-scrim,
.sheet-leave-to .sheet-scrim {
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
