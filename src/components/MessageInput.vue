<template>
  <div class="input-wrap" :class="`p-${platform}`">
    <div v-if="uploading" class="upload-progress" aria-hidden="true">
      <div
        class="upload-progress-fill"
        :style="{ width: progress != null ? `${progress}%` : '40%' }"
        :class="{ 'is-indeterminate': progress == null }"
      />
    </div>

    <transition name="hint">
      <p v-if="uploading" class="hint hint-upload">
        <span class="hint-dot" />
        Rasm yuborilmoqda<span v-if="progress != null"> · {{ progress }}%</span>
      </p>
    </transition>

    <transition name="hint">
      <p v-if="imageError" class="hint hint-error">{{ imageError }}</p>
    </transition>

    <div class="input-area">
      <button
        type="button"
        class="attach-button"
        :disabled="disabled"
        @click="handlePickImage"
        aria-label="Kamera yoki galereyadan rasm tanlash"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49L12.95 2.56a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 1 1-2.83-2.83l8.49-8.48"
          />
        </svg>
      </button>

      <div class="text-shell">
        <input
          v-model="text"
          type="text"
          placeholder="Xabar yozing..."
          :disabled="disabled"
          @keyup.enter="handleSendText"
          class="text-input"
        />
      </div>

      <button
        type="button"
        class="send-button"
        :class="{ 'is-active': !!text.trim() && !disabled }"
        :disabled="disabled || !text.trim()"
        @click="handleSendText"
        aria-label="Yuborish"
      >
        <svg
          v-if="!uploading"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
        <span v-else class="send-spinner" aria-hidden="true" />
      </button>

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        style="display: none"
        @change="handleFileSelected"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Capacitor } from '@capacitor/core'
import { devWarn } from '../utils/devLog'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

const platform = __IFODA_PLATFORM__

const props = defineProps<{
  disabled?: boolean
  uploading?: boolean
  progress?: number
  initialText?: string
}>()

onMounted(() => {
  if (props.initialText) text.value = props.initialText
})

defineExpose({ triggerImagePick: () => handlePickImage() })

const emit = defineEmits<{
  'send-text': [text: string]
  'send-image': [file: File]
}>()

const text = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const imageError = ref('')

const MAX_IMAGE_BYTES = 20 * 1024 * 1024

function mb(bytes: number) {
  return (bytes / (1024 * 1024)).toFixed(1)
}

function validateImage(file: File): boolean {
  imageError.value = ''
  if (file.size > MAX_IMAGE_BYTES) {
    imageError.value = `Rasm hajmi 20MB dan oshmasligi kerak. Hozirgi: ${mb(file.size)}MB`
    return false
  }
  return true
}

function handleSendText() {
  if (text.value.trim()) {
    emit('send-text', text.value)
    text.value = ''
  }
}

function openFileInput() {
  fileInput.value?.click()
}

function handleFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files?.[0]) {
    const file = input.files[0]
    if (validateImage(file)) {
      emit('send-image', file)
    }
    input.value = ''
  }
}

async function handlePickImage() {
  // Web’da oddiy file picker
  if (!Capacitor.isNativePlatform()) {
    openFileInput()
    return
  }

  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      resultType: CameraResultType.Uri,
      source: CameraSource.Prompt, // Camera yoki Gallery tanlashni so'raydi
      promptLabelHeader: 'Rasm tanlang',
      promptLabelPhoto: 'Galereyadan',
      promptLabelPicture: 'Kameradan',
      promptLabelCancel: 'Bekor qilish',
    })

    const webPath = photo.webPath
    if (!webPath) return

    const res = await fetch(webPath)
    const blob = await res.blob()
    const ext = blob.type.includes('png') ? 'png' : 'jpg'
    const file = new File([blob], `photo.${ext}`, { type: blob.type })
    if (validateImage(file)) {
      emit('send-image', file)
    }
  } catch (e) {
    // User cancel qilsa yoki permission bo'lmasa shu yerga tushadi
    devWarn('Image pick cancelled or failed:', e)
  }
}
</script>

<style scoped>
.input-wrap {
  position: relative;
  padding: 8px 12px var(--safe-bottom, 0px) 12px;
  background: var(--surface-elevated, var(--color-surface));
  border-top: 1px solid var(--separator, var(--color-border));
  backdrop-filter: var(--glass-blur, blur(20px));
  -webkit-backdrop-filter: var(--glass-blur, blur(20px));
}

.p-ios {
  background: color-mix(in srgb, var(--surface-elevated) 78%, transparent);
}

.p-android {
  /* chat-header bilan bir xil sirt — ko'zga yorqir urilmaydi.
     S22 dynamic color (Material You) bilan ham organik chiqadi. */
  background: var(--surface-container, var(--surface-elevated));
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

/* Upload progress thin line at very top */
.upload-progress {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 14%, transparent));
  overflow: hidden;
}

.upload-progress-fill {
  height: 100%;
  background: var(--brand);
  transition: width 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  border-radius: 0 2px 2px 0;
}

.upload-progress-fill.is-indeterminate {
  animation: indet 1.2s ease-in-out infinite;
}

@keyframes indet {
  0% {
    transform: translateX(-100%);
    width: 40%;
  }
  50% {
    transform: translateX(60%);
    width: 40%;
  }
  100% {
    transform: translateX(260%);
    width: 40%;
  }
}

/* Hints */
.hint {
  margin: 0 4px 8px 4px;
  font-size: 12.5px;
  font-family: var(--font-sans);
  display: flex;
  align-items: center;
  gap: 6px;
  letter-spacing: -0.005em;
}

.hint-upload {
  color: var(--text-secondary);
}

.hint-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 18%, transparent);
  animation: pulse-dot 1.6s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

.hint-error {
  padding: 8px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--danger) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--danger) 22%, transparent);
  color: var(--danger);
}

.hint-enter-active,
.hint-leave-active {
  transition:
    opacity 180ms var(--ease-apple),
    transform 180ms var(--ease-apple);
}
.hint-enter-from,
.hint-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

/* Pill input area */
.input-area {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  background: var(--surface-container, color-mix(in srgb, var(--brand) 5%, var(--surface)));
  border: 1px solid var(--separator);
  border-radius: var(--radius-pill, 999px);
  transition:
    border-color 180ms var(--ease-apple),
    background 180ms var(--ease-apple);
}

.p-android .input-area {
  border-radius: 22px;
  background: var(--surface, var(--bg));
  border-color: color-mix(in srgb, var(--separator) 70%, transparent);
}

.input-area:focus-within {
  border-color: color-mix(in srgb, var(--brand) 40%, var(--separator));
  background: color-mix(in srgb, var(--brand) 6%, var(--surface));
}

/* Attach button */
.attach-button {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--brand);
  cursor: pointer;
  transition:
    background 160ms var(--ease-apple),
    transform 120ms var(--ease-apple),
    color 160ms var(--ease-apple);
}

.attach-button:hover:not(:disabled) {
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 12%, transparent));
}

.attach-button:active:not(:disabled) {
  transform: scale(0.94);
}

.attach-button:disabled {
  color: var(--text-tertiary);
  cursor: not-allowed;
  opacity: 0.6;
}

/* Text shell + input */
.text-shell {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.text-input {
  width: 100%;
  padding: 8px 6px;
  border: none;
  background: transparent;
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.35;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.text-input::placeholder {
  color: var(--text-tertiary);
}

.text-input:disabled {
  color: var(--text-tertiary);
  cursor: not-allowed;
}

/* Send button */
.send-button {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  cursor: pointer;
  transition:
    transform 140ms var(--ease-apple),
    background 180ms var(--ease-apple),
    opacity 180ms var(--ease-apple),
    box-shadow 180ms var(--ease-apple);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--brand) 28%, transparent);
}

.p-android .send-button {
  border-radius: 50%;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.14),
    0 2px 6px rgba(0, 0, 0, 0.08);
}

.send-button.is-active:hover {
  background: var(--brand-hover, var(--brand));
}

.send-button:active:not(:disabled) {
  transform: scale(0.92);
}

.send-button:disabled {
  background: color-mix(in srgb, var(--brand) 30%, transparent);
  color: color-mix(in srgb, var(--text-on-brand, #fff) 80%, transparent);
  cursor: not-allowed;
  box-shadow: none;
}

.send-button svg {
  transform: translateY(0);
}

.send-spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--text-on-brand, #fff) 35%, transparent);
  border-top-color: var(--text-on-brand, #fff);
  animation: spin 700ms linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
