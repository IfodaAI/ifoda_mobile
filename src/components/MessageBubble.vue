<template>
  <div class="message" :class="[messageClass, `is-${platform}`, { 'is-failed': isFailed }]">
    <div class="bubble" :class="{ 'has-image': !!message.image, 'is-product': isProduct }">
      <div v-if="isProduct" class="prod">
        <div v-if="disease" class="prodHead">
          <span class="prodTitle">{{ disease.name }}</span>
          <p v-if="disease.description" class="prodDesc">{{ disease.description }}</p>
        </div>

        <!-- Hydrated product cards (carousel) -->
        <div v-if="resolvedProducts.length" class="prodList">
          <button
            v-for="p in resolvedProducts"
            :key="p.id"
            type="button"
            class="prodCard"
            @click="openProduct(p.id)"
          >
            <div class="prodCardImg" aria-hidden="true">
              <img
                v-if="p.image_thumbnail"
                :src="p.image_thumbnail"
                :alt="p.name"
                loading="lazy"
                decoding="async"
              />
              <span v-else class="prodCardFallback">IF</span>
            </div>
            <span class="prodCardName">{{ p.name }}</span>
          </button>
        </div>

        <!-- Skeleton while hydrating -->
        <div v-else-if="productsCount > 0" class="prodList prodList--loading" aria-busy="true">
          <div v-for="i in Math.min(productsCount, 4)" :key="i" class="prodCardSkel">
            <div class="prodCardSkelImg" />
            <div class="prodCardSkelLine" />
          </div>
        </div>

        <button v-if="productsCount > 0" class="prodBtn" type="button" @click="handleAddProducts">
          <span>Barcha dorilar</span>
          <span class="prodCount">{{ productsCount }}</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <button
        v-if="message.image"
        class="image-button"
        type="button"
        @click="isPreviewOpen = true"
        aria-label="Rasmni kattalashtirib ko‘rish"
      >
        <img :src="message.image" class="image" alt="Yuborilgan rasm" />
      </button>

      <p v-if="!isProduct && hasAnyText" class="text">
        <TransitionGroup name="seg" tag="span" class="text-segments">
          <span v-for="(seg, i) in segments" :key="i" class="seg">{{ seg }}</span>
        </TransitionGroup>
        <span v-if="showCursor" class="dots" aria-hidden="true"> <i></i><i></i><i></i> </span>
      </p>
    </div>

    <p class="time">
      <span class="timeText">{{ formatTime(message.created_date) }}</span>
      <span v-if="isSending" class="meta"> · Yuborilmoqda…</span>
      <button v-else-if="isFailed" class="retry" type="button" @click="emit('retry', message)">
        Qayta yuborish
      </button>
    </p>
  </div>

  <teleport to="body">
    <div
      v-if="isPreviewOpen && message.image"
      class="preview-overlay"
      @click.self="isPreviewOpen = false"
    >
      <button
        class="preview-close"
        type="button"
        @click="isPreviewOpen = false"
        aria-label="Yopish"
      >
        ✕
      </button>
      <img class="preview-image" :src="message.image" alt="Rasm preview" />
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Message } from '../api/types'
import { useRouter } from 'vue-router'
import { useUiStore } from '../stores/ui'
import { useProductsStore } from '../stores/products'

const platform = __IFODA_PLATFORM__

const props = defineProps<{
  message: Message
}>()

const emit = defineEmits<{
  retry: [message: Message]
}>()

const isPreviewOpen = ref(false)
const router = useRouter()
const ui = useUiStore()
const productsStore = useProductsStore()

function formatTime(dateString: string): string {
  try {
    const date = new Date(dateString)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

const messageClass = computed(() => {
  return props.message.role === 'QUESTION' ? 'question' : 'answer'
})

const isSending = computed(
  () => props.message.role === 'QUESTION' && props.message.client_status === 'sending',
)
const isFailed = computed(
  () => props.message.role === 'QUESTION' && props.message.client_status === 'failed',
)

const isProduct = computed(() => props.message.content_type === 'PRODUCT')
const disease = computed(
  () => props.message.diseases?.[0] ?? props.message.diseases_info?.[0] ?? null,
)

// Resolve product IDs against the products store cache. Chat store hydrates
// these on history fetch, so by the time the bubble mounts most should be
// present. We also self-trigger a fetch as a safety net (idempotent in store).
const PRODUCT_PREVIEW_LIMIT = 6
const resolvedProducts = computed(() => {
  if (!isProduct.value) return []
  const ids = Array.isArray(props.message.products) ? props.message.products : []
  const out: { id: string; name: string; image_thumbnail: string | null }[] = []
  for (const id of ids.slice(0, PRODUCT_PREVIEW_LIMIT)) {
    if (typeof id !== 'string') continue
    const cached = productsStore.getCachedProduct(id)
    if (cached) {
      out.push({
        id: cached.id,
        name: cached.name,
        image_thumbnail: cached.image_thumbnail ?? null,
      })
    }
  }
  return out
})

function openProduct(id: string) {
  router.push(`/products/${id}`)
}
const productsCount = computed(() =>
  Array.isArray(props.message.products) ? props.message.products.length : 0,
)

// Chunked fade-in instead of per-character typewriter — eliminates layout
// jitter that arose when text grew letter-by-letter (each char re-flowed the
// bubble). New text is committed in segments, each fading in via TransitionGroup.
const segments = ref<string[]>([])
const hasAnyText = computed(() => segments.value.length > 0)
const showCursor = computed(() =>
  Boolean(props.message.role === 'ANSWER' && props.message.is_streaming),
)

let committedLength = 0
let pendingBuffer = ''
let pendingFlushTimer: ReturnType<typeof setTimeout> | null = null

const MIN_CHUNK = 22 // commit when buffer reaches this size...
const FLUSH_DELAY_MS = 140 // ...or after this idle delay since last update

function clearFlushTimer() {
  if (pendingFlushTimer) {
    clearTimeout(pendingFlushTimer)
    pendingFlushTimer = null
  }
}

function flushPending() {
  clearFlushTimer()
  if (!pendingBuffer) return
  segments.value = [...segments.value, pendingBuffer]
  committedLength += pendingBuffer.length
  pendingBuffer = ''
}

function ingestText(next: string) {
  // Reset path (text shrank or message reloaded)
  if (next.length < committedLength + pendingBuffer.length) {
    clearFlushTimer()
    segments.value = next ? [next] : []
    committedLength = next.length
    pendingBuffer = ''
    return
  }

  const delta = next.slice(committedLength + pendingBuffer.length)
  if (!delta) return
  pendingBuffer += delta

  // Commit immediately on natural boundaries or large enough buffer
  const hitBoundary = /[.!?\n](\s|$)/.test(pendingBuffer)
  if (hitBoundary || pendingBuffer.length >= MIN_CHUNK) {
    flushPending()
    return
  }

  // Otherwise wait briefly — if no more text arrives, commit what we have
  clearFlushTimer()
  pendingFlushTimer = setTimeout(flushPending, FLUSH_DELAY_MS)
}

watch(
  () => props.message.text ?? '',
  (next) => ingestText(next),
  { immediate: true },
)

watch(
  () => Boolean(props.message.is_streaming),
  (streaming) => {
    if (!streaming) {
      // Stream ended — flush any remaining buffered text
      flushPending()
      // Safety: ensure final text matches store value
      const finalText = props.message.text ?? ''
      const shown = segments.value.join('')
      if (shown !== finalText) {
        segments.value = finalText ? [finalText] : []
        committedLength = finalText.length
        pendingBuffer = ''
      }
    }
  },
)

onUnmounted(() => {
  clearFlushTimer()
})

// Safety net: if the chat store hadn't hydrated yet (e.g., this bubble was
// added from a websocket event after history load), self-trigger a fetch.
onMounted(() => {
  if (!isProduct.value) return
  const ids = Array.isArray(props.message.products) ? props.message.products : []
  const missing = ids.filter(
    (id): id is string => typeof id === 'string' && !productsStore.getCachedProduct(id),
  )
  if (missing.length === 0) return
  void productsStore.fetchProductsByIds(missing.slice(0, PRODUCT_PREVIEW_LIMIT), {
    product_skus: true,
    product_images: false,
  })
})

async function handleAddProducts() {
  const ids = Array.isArray(props.message.products) ? props.message.products : []
  if (!ids.length) {
    ui.toast('Dorilar topilmadi.', 'info', 2200)
    return
  }

  try {
    const q = ids.join(',')
    await router.push(`/products?ids=${encodeURIComponent(q)}`)
  } catch (e) {
    console.error(e)
    ui.toast('Dorilar ro‘yxatini ochib bo‘lmadi.', 'error', 3200)
  }
}
</script>

<style scoped>
.message {
  display: flex;
  margin-bottom: 6px;
  padding: 0 2px;
  animation: bubbleIn 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)) both;
}

@keyframes bubbleIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.question {
  justify-content: flex-end;
}

.message.answer {
  justify-content: flex-start;
}

.bubble {
  max-width: 78%;
  padding: 10px 14px;
  word-wrap: break-word;
  overflow-wrap: anywhere;
  font-family: var(--font-sans);
  transition: transform 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

/* iOS — softer, more rounded */
.is-ios .bubble {
  border-radius: 20px;
}

/* Android — flatter Material */
.is-android .bubble {
  border-radius: 16px;
}

/* User bubbles — brand fill, asymmetric bottom-right corner */
.message.question .bubble {
  background: var(--brand);
  color: var(--text-on-brand);
  border: 1px solid color-mix(in srgb, var(--brand) 85%, #000 0%);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--brand) 22%, transparent);
}

.is-ios.question .bubble {
  border-bottom-right-radius: 6px;
}

.is-android.question .bubble {
  border-bottom-right-radius: 4px;
}

/* AI bubbles — surface with subtle border, asymmetric bottom-left */
.message.answer .bubble {
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--separator);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--text) 4%, transparent);
}

.is-ios.answer .bubble {
  border-bottom-left-radius: 6px;
}

.is-android.answer .bubble {
  border-bottom-left-radius: 4px;
}

.message.is-failed .bubble {
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--danger) 18%, transparent);
}

.text {
  margin: 0;
  font-size: 15px;
  line-height: 1.42;
  letter-spacing: -0.005em;
  white-space: pre-wrap;
}

/* Segmented text reveal — chunks fade in instead of char-by-char typewriter,
   which eliminates per-letter layout jitter. */
.text-segments {
  display: contents;
}
.seg {
  display: inline;
}
.seg-enter-active {
  transition:
    opacity 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    filter 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.seg-enter-from {
  opacity: 0;
  filter: blur(2px);
}
.seg-enter-to {
  opacity: 1;
  filter: blur(0);
}
/* No leave animation — segments aren't removed in normal flow */

/* Typing dots — Apple-style bouncing */
.dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 6px;
  vertical-align: middle;
}

.dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.5;
  animation: dotBounce 1.1s infinite var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

.dots i:nth-child(2) {
  animation-delay: 0.15s;
}

.dots i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes dotBounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

/* Product card inside bubble */
.prod {
  display: grid;
  gap: 12px;
}

.prodHead {
  display: grid;
  gap: 4px;
}

.prodTitle {
  font-family: var(--font-display, var(--font-sans));
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.02em;
  color: inherit;
}

.prodDesc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.46;
  opacity: 0.88;
}

/* Product cards carousel */
.prodList {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
  margin: 0 -4px;
  padding: 2px 4px 4px;
  scroll-snap-type: x mandatory;
}
.prodList::-webkit-scrollbar {
  display: none;
}

.prodCard {
  flex: 0 0 116px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  background: color-mix(in srgb, currentColor 6%, transparent);
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
  scroll-snap-align: start;
  transition:
    transform 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  -webkit-tap-highlight-color: transparent;
}
.prodCard:active {
  transform: scale(0.97);
  background: color-mix(in srgb, currentColor 12%, transparent);
}

.prodCardImg {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-elevated);
  display: grid;
  place-items: center;
  border: 0.5px solid color-mix(in srgb, currentColor 10%, transparent);
}
.prodCardImg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.prodCardFallback {
  font-family: var(--font-display, var(--font-sans));
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  letter-spacing: -0.01em;
}

.prodCardName {
  font-family: var(--font-sans);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: inherit;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Loading skeletons (while hydrating) */
.prodList--loading {
  pointer-events: none;
}
.prodCardSkel {
  flex: 0 0 116px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: 14px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.prodCardSkelImg {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  position: relative;
  overflow: hidden;
}
.prodCardSkelLine {
  height: 10px;
  border-radius: 5px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  width: 80%;
  position: relative;
  overflow: hidden;
}
.prodCardSkelImg::after,
.prodCardSkelLine::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, currentColor 8%, transparent) 50%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: prodSkelShimmer 1.4s ease-in-out infinite;
}
@keyframes prodSkelShimmer {
  100% {
    transform: translateX(100%);
  }
}

.prodBtn {
  width: 100%;
  border: 0;
  border-radius: 14px;
  padding: 10px 14px;
  cursor: pointer;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 13.5px;
  letter-spacing: -0.005em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition:
    transform 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.prodBtn svg {
  width: 14px;
  height: 14px;
  opacity: 0.7;
}

.message.answer .prodBtn {
  background: var(--brand);
  color: var(--text-on-brand);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--brand) 28%, transparent);
}

.message.question .prodBtn {
  background: color-mix(in srgb, var(--text-on-brand) 16%, transparent);
  color: var(--text-on-brand);
  border: 1px solid color-mix(in srgb, var(--text-on-brand) 22%, transparent);
}

.prodBtn:active {
  transform: scale(0.985);
}

.prodCount {
  min-width: 22px;
  height: 22px;
  padding: 0 8px;
  border-radius: var(--radius-pill, 999px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.message.answer .prodCount {
  background: color-mix(in srgb, var(--text-on-brand) 24%, transparent);
  color: var(--text-on-brand);
}

.message.question .prodCount {
  background: color-mix(in srgb, var(--text-on-brand) 22%, transparent);
  color: var(--text-on-brand);
}

/* Image inside bubble */
.image-button {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  border-radius: 14px;
  overflow: hidden;
  transition: transform 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  margin-bottom: 6px;
}

.image-button:active {
  transform: scale(0.985);
}

.bubble.has-image .image-button:last-child {
  margin-bottom: 0;
}

.image {
  display: block;
  max-width: 100%;
  width: 100%;
  border-radius: 14px;
  object-fit: cover;
}

/* Preview overlay */
.preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(8, 12, 20, 0.84);
  backdrop-filter: blur(var(--glass-blur, 18px));
  -webkit-backdrop-filter: blur(var(--glass-blur, 18px));
  display: grid;
  place-items: center;
  padding: calc(var(--safe-top, 0px) + 18px) 18px calc(var(--safe-bottom, 0px) + 18px);
  z-index: 9999;
  animation: overlayIn 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes overlayIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.preview-image {
  max-width: min(920px, 100%);
  max-height: 84vh;
  border-radius: var(--radius-lg, 18px);
  border: 1px solid color-mix(in srgb, #fff 14%, transparent);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.5);
  background: #fff;
}

.preview-close {
  position: absolute;
  top: calc(var(--safe-top, 0px) + 14px);
  right: 14px;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, #fff 16%, transparent);
  background: color-mix(in srgb, #fff 10%, transparent);
  color: #fff;
  cursor: pointer;
  font-size: 16px;
  transition: background 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

.preview-close:hover {
  background: color-mix(in srgb, #fff 16%, transparent);
}

/* Timestamps + meta — outside bubble, always visible */
.time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  margin: 4px 6px 0;
  opacity: 0.85;
  line-height: 1;
}

.message.question .time {
  justify-content: flex-end;
}

.message.is-failed .time {
  opacity: 1;
}

.timeText {
  color: var(--text-tertiary);
  letter-spacing: 0.01em;
}

.message.question .timeText {
  color: color-mix(in srgb, var(--text-on-brand) 70%, transparent);
}

.meta {
  font-size: 11px;
  color: color-mix(in srgb, var(--text-on-brand) 75%, transparent);
}

.retry {
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, var(--danger) 60%, transparent);
  background: transparent;
  color: var(--danger);
  padding: 3px 9px;
  border-radius: var(--radius-pill, 999px);
  cursor: pointer;
  letter-spacing: -0.005em;
  transition: background 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

.message.question .retry {
  color: var(--text-on-brand);
  border-color: color-mix(in srgb, var(--text-on-brand) 55%, transparent);
  background: color-mix(in srgb, var(--text-on-brand) 12%, transparent);
}

.retry:active {
  transform: scale(0.97);
}
</style>
