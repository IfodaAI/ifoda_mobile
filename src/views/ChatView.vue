<template>
  <div class="chat-container" :class="`platform-${platform}`">
    <!-- Header -->
    <header class="chat-header" :class="`chat-header--${platform}`">
      <button class="header-back" type="button" @click="goBack" aria-label="Orqaga">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="20"
          height="20"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <div class="ai-avatar" :class="wsStatus">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="20"
          height="20"
          aria-hidden="true"
        >
          <rect x="4" y="8" width="16" height="11" rx="3" />
          <circle cx="9" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="15" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
          <path d="M12 8V5" />
          <circle cx="12" cy="4" r="1" fill="currentColor" stroke="none" />
          <path d="M4 12H2M22 12h-2" />
        </svg>
        <span class="avatar-pulse" :class="wsStatus" aria-hidden="true"></span>
      </div>
      <div class="ai-info">
        <div class="ai-name">AI Agronom</div>
        <div class="ai-status-line">
          <span class="status-dot" :class="wsStatus"></span>
          <span class="status-text">{{ connectionLabel }}</span>
        </div>
      </div>
      <span class="header-badge" aria-hidden="true">BETA</span>
    </header>

    <!-- Messages list -->
    <div ref="listEl" class="messages-list" @scroll="handleScroll">
      <div v-if="chat.isLoadingMessages" class="loading">
        <div class="loading-skeleton">
          <div class="sk-bubble sk-bubble--ai"></div>
          <div class="sk-bubble sk-bubble--me"></div>
          <div class="sk-bubble sk-bubble--ai sk-bubble--sm"></div>
        </div>
      </div>
      <div v-else-if="chat.messages.length === 0" class="empty">
        <div class="empty-card">
          <div class="empty-icon-wrap" :class="`empty-icon-wrap--${platform}`">
            <svg
              v-if="platform === 'ios'"
              viewBox="0 0 24 24"
              class="empty-icon"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2v3" />
              <circle cx="12" cy="2" r="0.8" fill="currentColor" />
              <rect x="4" y="6" width="16" height="13" rx="3.5" />
              <circle cx="9" cy="12" r="1.4" fill="currentColor" />
              <circle cx="15" cy="12" r="1.4" fill="currentColor" />
              <path d="M9 16.5c1.2.8 4.8.8 6 0" />
              <path d="M2 13h2M20 13h2" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              class="empty-icon"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d="M12 1.6a1 1 0 0 1 1 1V5h3.5A3.5 3.5 0 0 1 20 8.5v8A3.5 3.5 0 0 1 16.5 20h-9A3.5 3.5 0 0 1 4 16.5v-8A3.5 3.5 0 0 1 7.5 5H11V2.6a1 1 0 0 1 1-1Zm-3 9.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Zm6 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM3 11h1.5v3H3a1 1 0 0 1 0-2v-1Zm16.5 0H21a1 1 0 0 1 0 2v1h-1.5v-3Z"
              />
            </svg>
          </div>
          <p class="empty-eyebrow">AI Agronom</p>
          <p class="empty-title">Agro savollar uchun shaxsiy maslahatchi</p>
          <p class="empty-sub">
            Yaproq rasmini yuboring yoki savol yozing — AI tezkor va aniq javob beradi.
          </p>
          <div class="chips" aria-label="Imkoniyatlar">
            <span class="chip">
              <span class="chip-dot"></span>
              Tezkor javob
            </span>
            <span class="chip">
              <span class="chip-dot"></span>
              Rasm tahlili
            </span>
            <span class="chip">
              <span class="chip-dot"></span>
              Mutaxassis bilim
            </span>
          </div>
          <p class="empty-hint">
            Pastdagi maydonga savol yozing yoki tezkor savollardan birini tanlang.
          </p>

          <p v-if="initError" class="init-error">
            {{ initError }}
          </p>
          <button v-if="initError" class="retry" type="button" @click="initChat">
            Qayta urinish
          </button>
        </div>
      </div>
      <div v-else class="messages-stream">
        <MessageBubble
          v-for="msg in renderedMessages"
          :key="msg.id"
          :message="msg"
          @retry="handleRetry"
        />

        <!-- AI typing indicator (left side, AI bubble) -->
        <Transition name="ai-typing">
          <div
            v-if="showTypingBubble"
            class="typing-row"
            aria-live="polite"
            aria-label="AI yozmoqda"
          >
            <div class="typing-bubble">
              <span class="typing-dots" aria-hidden="true"> <i></i><i></i><i></i> </span>
            </div>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Input area -->
    <div ref="dockEl" class="input-dock" :class="`input-dock--${platform}`">
      <div class="quick-chips" aria-label="Tez savollar">
        <button
          v-for="chip in quickChips"
          :key="chip.label"
          class="qchip"
          :class="{ 'qchip--cam': chip.camera }"
          type="button"
          :disabled="chat.awaitingAi || !chat.room?.id"
          @click="chip.camera ? triggerCamera() : handleSendText(chip.message)"
        >
          <span class="qchip-icon" aria-hidden="true">{{ chip.icon }}</span>
          <span class="qchip-label">{{ chip.label }}</span>
        </button>
      </div>
      <MessageInput
        ref="msgInputRef"
        :disabled="!chat.room?.id || chat.isLoadingMessages || chat.awaitingAi"
        :uploading="chat.isUploadingImage"
        :progress="chat.imageUploadProgress ?? undefined"
        :initial-text="initialDraft"
        @send-text="handleSendText"
        @send-image="handleSendImage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUnmounted, nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import { useUiStore } from '../stores/ui'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import MessageBubble from '../components/MessageBubble.vue'
import MessageInput from '../components/MessageInput.vue'
import { useWebSocket, type WsStatus } from '../composables/useWebSocket'
import { resizeImageIfNeeded } from '../utils/image'
import { humanizeApiError, isGloballyHandled } from '../utils/errors'
import { onAuthLogout } from '../stores/auth'

const platform = __IFODA_PLATFORM__

// Windowing cap: keep chat render cost O(constant) regardless of history size.
// Older messages remain in store (for context and streaming state) but only
// the last N are rendered; scrolling up expands the window before paging.
const RENDER_WINDOW = 300
const RENDER_WINDOW_STEP = 100

const router = useRouter()
const auth = useAuthStore()
const chat = useChatStore()
const { aiStatus } = storeToRefs(chat)
const ui = useUiStore()
const productsStore = useProductsStore()
const cart = useCartStore()
const wsStatus = ref<WsStatus>('idle')

const initialDraft = chat.consumeDraftMessage()
const pendingAutoSendText = chat.consumeAutoSend()

const connectionLabel = computed(() => {
  switch (wsStatus.value) {
    case 'connected':
      return 'Onlayn · 24/7 maslahat'
    case 'connecting':
    case 'idle':
      return 'Ulanmoqda...'
    case 'disconnected':
      return 'Ulanish uzildi'
    case 'error':
      return 'Ulanish xatosi'
    default:
      return 'Ulanmoqda...'
  }
})
const initError = ref('')
const aiStatusMessage = computed(() =>
  aiStatus.value?.message ? String(aiStatus.value.message) : '',
)

// Show a left-aligned AI typing bubble when AI is processing AND we don't
// already have a streaming AI message at the tail (which has its own cursor).
const showTypingBubble = computed(() => {
  if (!chat.awaitingAi) return false
  const last = renderedMessages.value[renderedMessages.value.length - 1]
  if (!last) return true
  // If last bubble is the AI's own streaming reply, the bubble cursor handles it.
  const isAiStreaming = (
    last as { sender?: string; role?: string; status?: string; is_streaming?: boolean }
  ).is_streaming
  if (isAiStreaming) return false
  // If the latest message is the user's just-sent one, AI hasn't started yet → show typing.
  return true
})
const ws = useWebSocket({
  onMessage: (m) => {
    // Echo muammosi uchun: odatda WS orqali faqat admin javoblarini qabul qilamiz.
    // Lekin backend ba'zida end-marker yuboradi: { stream:false, chunk:"" } (role/content_type yo'q).
    // Shuning uchun stream payloadlarni drop qilmaymiz — store unlock logikasi ishlaydi.
    const u = m as unknown as Record<string, unknown>
    const isStreamPayload = typeof u.stream === 'boolean' || typeof u.chunk === 'string'
    if (m.role !== 'ANSWER' && !isStreamPayload) return
    chat.addMessage(m)
  },
  onAiStatus: (s) => {
    chat.setAiStatus(s)
  },
  onStatusChange: (s) => {
    wsStatus.value = s
  },
})

const listEl = ref<HTMLElement | null>(null)
const dockEl = ref<HTMLElement | null>(null)
const msgInputRef = ref<{ triggerImagePick: () => void } | null>(null)

const quickChips = [
  { icon: '📷', label: 'Rasmdan kasallik aniqlash', camera: true, message: '' },
  {
    icon: '🐛',
    label: 'Hasharot',
    camera: false,
    message: "Ekinimda hasharot/zararkunanda paydo bo'ldi. Qanday dori qo'llashim kerak?",
  },
  {
    icon: '🌱',
    label: "O'g'it maslahat",
    camera: false,
    message:
      "Ekinlarimga qaysi o'g'it va qancha miqdorda berish kerak? Ekin turini va bosqichini ayting deb so'rang.",
  },
  {
    icon: '💧',
    label: "Sug'orish",
    camera: false,
    message: "Bugungi ob-havo va ekin turiga qarab sug'orish vaqti va miqdori haqida maslahat ber.",
  },
  {
    icon: '🌿',
    label: 'Profilaktika',
    camera: false,
    message:
      "Kasallik va zararkunandalardan oldindan himoya qilish uchun qanday choralar ko'rish kerak?",
  },
  {
    icon: '⏱️',
    label: 'Ekish vaqti',
    camera: false,
    message: 'Hozirgi mavsum va hududim uchun qaysi ekinlarni ekish vaqti keldi?',
  },
]

function triggerCamera() {
  msgInputRef.value?.triggerImagePick()
}
const isPreservingScroll = ref(false)
const visibleCount = ref(RENDER_WINDOW)
const userScrolledUp = ref(false)

// Only render the tail of the history to avoid N-thousand DOM nodes for long
// chats. Window expands as the user scrolls up; store keeps everything.
const renderedMessages = computed(() => {
  const all = chat.messages
  if (all.length <= visibleCount.value) return all
  return all.slice(all.length - visibleCount.value)
})

async function scrollToBottom() {
  await nextTick()
  const el = listEl.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

function isNearBottom(el: HTMLElement, tolerancePx = 120): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= tolerancePx
}

watch(
  () => chat.messages.length,
  async () => {
    if (isPreservingScroll.value) return
    // Respect user intent: if they scrolled up to read history, don't yank
    // the viewport back to the bottom when new messages stream in.
    if (userScrolledUp.value) return
    await scrollToBottom()
  },
)

// Chat fills the viewport with a fixed layout; prevent the outer page from
// scrolling so the header and input-dock can never slide out of view (they
// used to be pushed off by the app-shell's reserved bottom padding + URL-bar
// collapse on mobile browsers).
const prevBodyOverflow = typeof document !== 'undefined' ? document.body.style.overflow : ''
const prevHtmlOverflow =
  typeof document !== 'undefined' ? document.documentElement.style.overflow : ''
if (typeof document !== 'undefined') {
  document.body.style.overflow = 'hidden'
  document.documentElement.style.overflow = 'hidden'
}
onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = prevBodyOverflow
  document.documentElement.style.overflow = prevHtmlOverflow
})

// Measure the input-dock and expose its height as a CSS variable so the
// messages-list bottom padding always matches (dock grows when the textarea
// expands or when the `ai-status-dock` appears).
let dockResizeObserver: ResizeObserver | null = null

function applyDockHeight(h: number) {
  const el = listEl.value
  if (!el) return
  // Round up to avoid subpixel clipping of the last message bubble.
  el.style.setProperty('--dock-height', `${Math.ceil(h)}px`)
}

onMounted(async () => {
  await initChat()

  // ResizeObserver may be missing in ancient WebViews; fall back to a
  // one-shot measurement in that case.
  const dock = dockEl.value
  if (dock) {
    if (typeof ResizeObserver !== 'undefined') {
      dockResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          // `getBoundingClientRect()` reflects padding (incl. env safe-area);
          // `contentRect` would miss it and under-reserve bottom padding.
          const rect = (entry.target as HTMLElement).getBoundingClientRect()
          applyDockHeight(rect.height)
        }
      })
      dockResizeObserver.observe(dock)
    }
    applyDockHeight(dock.getBoundingClientRect().height)
  }
})

onBeforeUnmount(() => {
  dockResizeObserver?.disconnect()
  dockResizeObserver = null
})

// React to token rotation (refresh flow): tell WS to reconnect with new token.
watch(
  () => auth.accessToken,
  (token) => {
    if (token) ws.updateToken(token)
    else ws.disconnect()
  },
)

// Centralized lifecycle: on logout (explicit or 401-forced), tear down WS and
// reset chat state so stale sockets/messages don't survive into next session.
const unregisterLogoutHook = onAuthLogout(() => {
  ws.disconnect()
  chat.reset()
})
onUnmounted(() => {
  unregisterLogoutHook()
})

async function initChat() {
  initError.value = ''
  try {
    // 1. Room olish
    const room = await chat.fetchRoom()
    if (!room) {
      initError.value = 'Room topilmadi.'
      return
    }

    // 2. Messages olish
    await chat.fetchMessages(room.id, 1)

    // 3. WebSocket ulanish — only if we actually have a token. Connecting with
    // an empty token burns exponential backoff and pollutes server logs.
    const token = auth.accessToken
    if (token) {
      ws.connect(room.id, token)
    } else {
      initError.value = 'Sessiya muddati tugagan. Qaytadan kiring.'
    }

    // 4. Mark as read
    await chat.markAsRead(room.id)
    await scrollToBottom()

    // 5. Auto-send pending message (from pre-fill shortcuts)
    if (pendingAutoSendText && token) {
      await handleSendText(pendingAutoSendText)
    }
  } catch (error) {
    console.error('Chat initialization error:', error)
    initError.value =
      humanizeApiError(error) ?? 'Chat yuklanmadi. Internetni tekshirib qayta urinib ko‘ring.'
    if (!isGloballyHandled(error)) {
      ui.toast(initError.value, 'error', 4200)
    }
  }
}

// Throttle scroll work: scroll events fire at ~60Hz on mobile; we only need
// a coarse decision ("is the user near top / near bottom?") per animation frame.
let scrollRafPending = false
let lastScrollTop = 0

function handleScroll() {
  const el = listEl.value
  if (!el) return
  lastScrollTop = el.scrollTop
  if (scrollRafPending) return
  scrollRafPending = true
  requestAnimationFrame(() => {
    scrollRafPending = false
    onScrollSettled()
  })
}

async function onScrollSettled() {
  const el = listEl.value
  if (!el) return
  if (!chat.room?.id) return

  // Track "scrolled up" intent so streaming/new messages don't force jumps.
  userScrolledUp.value = !isNearBottom(el)

  if (lastScrollTop > 80) return

  // Near top: expand render window first (cheap, no network), then page.
  if (chat.messages.length > visibleCount.value) {
    const prevHeight = el.scrollHeight
    visibleCount.value = Math.min(chat.messages.length, visibleCount.value + RENDER_WINDOW_STEP)
    await nextTick()
    el.scrollTop = el.scrollHeight - prevHeight
    return
  }

  if (!chat.hasMore || chat.isLoadingMore || chat.isLoadingMessages) return

  const prevHeight = el.scrollHeight
  isPreservingScroll.value = true
  try {
    await chat.fetchMoreMessages(chat.room.id)
    await nextTick()
    // Grow the window along with the store so the newly prepended page renders.
    visibleCount.value = Math.min(chat.messages.length, visibleCount.value + RENDER_WINDOW_STEP)
    await nextTick()
    const newHeight = el.scrollHeight
    el.scrollTop = newHeight - prevHeight
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(humanizeApiError(e) ?? 'Eski xabarlarni yuklab bo‘lmadi.', 'error', 4200)
    }
  } finally {
    window.setTimeout(() => {
      isPreservingScroll.value = false
    }, 0)
  }
}

async function handleSendText(text: string) {
  if (!chat.room?.id || !text.trim()) return
  // Sending new content means the user wants to follow the conversation again.
  userScrolledUp.value = false
  try {
    await chat.sendTextMessage(chat.room.id, text)
  } catch (error) {
    console.error('Failed to send message:', error)
    if (!isGloballyHandled(error)) {
      ui.toast(humanizeApiError(error) ?? 'Xabar yuborilmadi. Qayta urinib ko‘ring.', 'error', 4200)
    }
  }
}

async function handleRetry(message: import('../api/types').Message) {
  if (!chat.room?.id) return
  if (!message.text) return
  try {
    await chat.sendTextMessage(chat.room.id, String(message.text))
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(
        humanizeApiError(e) ?? 'Qayta yuborilmadi. Internetni tekshirib ko‘ring.',
        'error',
        4200,
      )
    }
  }
}

async function handleSendImage(file: File) {
  if (!chat.room?.id) return
  userScrolledUp.value = false
  try {
    const optimized = await resizeImageIfNeeded(file, { maxDim: 1600, quality: 0.82 })
    await chat.sendImageMessage(chat.room.id, optimized)
  } catch (error) {
    console.error('Failed to send image:', error)
    if (!isGloballyHandled(error)) {
      ui.toast(
        humanizeApiError(error) ?? 'Rasm yuborishda xatolik. Qayta urinib ko‘ring.',
        'error',
        4200,
      )
    }
  }
}

function goBack() {
  router.push('/products')
}

async function handleLogout() {
  const ok = await ui.confirm({
    title: 'Chiqish',
    message: 'Chiqishga ishonchisiz?',
    confirmText: 'Chiqish',
    cancelText: 'Bekor qilish',
  })
  if (!ok) return
  // auth.logout() runs registered hooks (WS disconnect + chat.reset) centrally.
  productsStore.reset()
  await cart.reset()
  await auth.logout()
  await router.push('/login')
}
</script>

<style scoped>
.chat-container {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  background: var(--bg);
  font-family: var(--font-sans);
  z-index: 1;
}

/* ===== Header ===== */
.chat-header {
  position: sticky;
  top: 0;
  z-index: 9;
  flex-shrink: 0;
  padding: calc(10px + var(--safe-top, env(safe-area-inset-top, 0px))) 14px 12px 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--separator);
}

.chat-header--ios {
  background: color-mix(in srgb, var(--surface-elevated) 78%, transparent);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
}

.chat-header--android {
  background: var(--surface-container);
  box-shadow:
    0 1px 0 var(--separator),
    0 2px 6px rgba(0, 0, 0, 0.04);
}

.header-back {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: transparent;
  border: none;
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background 160ms var(--ease-apple),
    transform 160ms var(--ease-apple);
}

.header-back:hover {
  background: var(--surface-container-high);
}

.header-back:active {
  transform: scale(0.92);
  background: var(--surface-container-high);
}

.ai-avatar {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: var(--brand-tint);
  color: var(--brand);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid color-mix(in srgb, var(--brand) 22%, transparent);
  transition:
    background 220ms var(--ease-apple),
    color 220ms var(--ease-apple);
}

.ai-avatar.disconnected,
.ai-avatar.error {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
  border-color: color-mix(in srgb, var(--danger) 24%, transparent);
}

.avatar-pulse {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--text-tertiary);
  border: 2px solid var(--surface);
}

.avatar-pulse.connected {
  background: #22c55e;
  box-shadow: 0 0 0 0 color-mix(in srgb, #22c55e 50%, transparent);
  animation: avatarPulse 2s ease-out infinite;
}

.avatar-pulse.disconnected,
.avatar-pulse.error {
  background: var(--danger);
}

.avatar-pulse.connecting,
.avatar-pulse.idle {
  background: var(--brand);
  animation: statusPulse 1.4s ease-in-out infinite;
}

@keyframes avatarPulse {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, #22c55e 45%, transparent);
  }

  70% {
    box-shadow: 0 0 0 6px color-mix(in srgb, #22c55e 0%, transparent);
  }

  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, #22c55e 0%, transparent);
  }
}

.ai-info {
  flex: 1;
  min-width: 0;
}

.ai-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.ai-status-line {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-tertiary);
  flex-shrink: 0;
}

.status-dot.connected {
  background: #22c55e;
}

.status-dot.disconnected,
.status-dot.error {
  background: var(--danger);
}

.status-dot.connecting,
.status-dot.idle {
  background: var(--brand);
  animation: statusPulse 1.4s ease-in-out infinite;
}

@keyframes statusPulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.35;
  }
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: -0.01em;
}

.header-badge {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--brand);
  background: var(--brand-tint);
  padding: 4px 8px;
  border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--brand) 22%, transparent);
  flex-shrink: 0;
}

/* ===== Messages list ===== */
.messages-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 16px 12px calc(var(--dock-height, 88px) + 78px + 14px) 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.messages-stream {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-dock {
  position: fixed;
  left: 0;
  right: 0;
  /* Chat route has showNav:false — dock sits flush to the bottom edge
     (plus iPhone safe-area inset only). */
  bottom: 0;
  padding-bottom: var(--safe-bottom, env(safe-area-inset-bottom, 0px));
  z-index: 8500;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 6px;
  background: linear-gradient(
    to top,
    var(--bg) 0%,
    var(--bg) 55%,
    color-mix(in srgb, var(--bg) 0%, transparent) 100%
  );
}

.messages-list::-webkit-scrollbar {
  width: 8px;
}

.messages-list::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--text) 8%, transparent);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: content-box;
}

/* ===== Quick chips ===== */
.quick-chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 12px 4px;
  scrollbar-width: none;
}

.quick-chips::-webkit-scrollbar {
  display: none;
}

.qchip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--separator);
  background: var(--bg-elevated);
  border-radius: var(--radius-pill);
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 180ms var(--ease-apple),
    border-color 180ms var(--ease-apple),
    transform 140ms var(--ease-apple);
  letter-spacing: -0.01em;
}

.qchip:active:not(:disabled) {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--text-on-brand, #fff);
  transform: scale(0.97);
}

.qchip:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.qchip--cam {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--text-on-brand, #fff);
  font-weight: 600;
}

.qchip-icon {
  font-size: 14px;
  line-height: 1;
}

.qchip-label {
  display: inline-block;
}

/* ===== AI typing bubble (left-aligned, inside messages list) ===== */
.typing-row {
  display: flex;
  justify-content: flex-start;
  padding: 4px 12px 8px;
}

.typing-bubble {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  min-height: 36px;
  padding: 10px 14px;
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 3px color-mix(in srgb, #000 6%, transparent);
}

.typing-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 12px;
}

.typing-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--brand) 65%, var(--text-tertiary));
  display: inline-block;
  animation: typing-bounce 1.2s ease-in-out infinite;
}

.typing-dots i:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-dots i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes typing-bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.45;
  }

  30% {
    transform: translateY(-5px);
    opacity: 1;
  }
}

.ai-typing-enter-active,
.ai-typing-leave-active {
  transition:
    opacity 200ms var(--ease-apple),
    transform 220ms var(--ease-apple);
}

.ai-typing-enter-from,
.ai-typing-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}

/* ===== Loading / Empty ===== */
.loading,
.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  color: var(--text-secondary);
  font-size: 14px;
}

.loading-skeleton {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 4px;
}

.sk-bubble {
  height: 44px;
  border-radius: 18px;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--text) 6%, transparent) 0%,
    color-mix(in srgb, var(--text) 10%, transparent) 50%,
    color-mix(in srgb, var(--text) 6%, transparent) 100%
  );
  background-size: 200% 100%;
  animation: bsShimmer 1.4s ease-in-out infinite;
}

.sk-bubble--ai {
  width: 70%;
  align-self: flex-start;
}

.sk-bubble--me {
  width: 55%;
  align-self: flex-end;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--brand) 14%, transparent) 0%,
    color-mix(in srgb, var(--brand) 22%, transparent) 50%,
    color-mix(in srgb, var(--brand) 14%, transparent) 100%
  );
  background-size: 200% 100%;
  animation: bsShimmer 1.4s ease-in-out infinite;
}

.sk-bubble--sm {
  width: 40%;
  height: 32px;
}

@keyframes bsShimmer {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

.empty-card {
  width: min(520px, 100%);
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 22px;
  padding: 24px 20px 18px;
  text-align: left;
}

.empty-icon-wrap {
  width: 96px;
  height: 96px;
  border-radius: 28px;
  background: var(--brand-tint);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 0 18px 0;
  color: var(--brand);
}

.empty-icon-wrap--android {
  background: var(--brand);
  color: var(--text-on-brand);
  box-shadow: 0 6px 18px color-mix(in srgb, var(--brand) 28%, transparent);
}

.empty-icon {
  width: 44px;
  height: 44px;
}

.empty-eyebrow {
  margin: 0 0 6px 0;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--brand);
}

.empty-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.empty-sub {
  margin: 8px 0 16px 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary);
  letter-spacing: -0.01em;
}

.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  padding: 6px 10px;
  border-radius: var(--radius-pill);
  background: var(--brand-tint);
  border: 1px solid color-mix(in srgb, var(--brand) 22%, transparent);
  color: var(--brand);
  letter-spacing: -0.01em;
}

.chip-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--brand);
}

.empty-hint {
  margin: 0;
  font-size: 13px;
  color: var(--text-tertiary);
  line-height: 1.5;
}

.init-error {
  margin: 14px 0 0 0;
  font-size: 13px;
  color: var(--danger);
  font-weight: 500;
}

.retry {
  margin-top: 10px;
  background: var(--brand);
  border: none;
  color: var(--text-on-brand);
  border-radius: var(--radius-pill);
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 140ms var(--ease-apple),
    background 180ms var(--ease-apple);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--brand) 25%, transparent);
}

.retry:active {
  transform: scale(0.97);
  background: var(--brand-hover);
}
</style>
