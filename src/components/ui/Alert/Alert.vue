<template>
  <div
    v-if="visible"
    class="alert"
    :class="[`alert--${tone}`, { 'alert--banner': banner }]"
    role="alert"
  >
    <div class="alert__icon" aria-hidden="true">
      <slot name="icon">
        <svg
          v-if="tone === 'danger'"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 9v4M12 17h.01" />
          <path
            d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          />
        </svg>
        <svg
          v-else-if="tone === 'warning'"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <svg
          v-else-if="tone === 'success'"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <svg
          v-else
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      </slot>
    </div>

    <div class="alert__body">
      <div v-if="title" class="alert__title">{{ title }}</div>
      <div v-if="message || $slots.default" class="alert__message">
        <slot>{{ message }}</slot>
      </div>
      <div v-if="$slots.actions" class="alert__actions">
        <slot name="actions" />
      </div>
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="alert__close"
      aria-label="Yopish"
      @click="onClose"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"
        />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    tone?: 'info' | 'success' | 'warning' | 'danger' | 'brand'
    title?: string
    message?: string
    dismissible?: boolean
    /** Full-width banner (no rounded corners). */
    banner?: boolean
  }>(),
  {
    tone: 'info',
    dismissible: false,
    banner: false,
  },
)

const emit = defineEmits<{ dismiss: [] }>()
const visible = ref(true)

function onClose() {
  visible.value = false
  emit('dismiss')
}
</script>

<style scoped>
.alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 0.5px solid transparent;
  font: var(--text-body, var(--text-body-md));
}
.alert--banner {
  border-radius: 0;
  padding: 14px 20px;
}

.alert--info {
  background: rgba(0, 122, 255, 0.1);
  border-color: rgba(0, 122, 255, 0.2);
  color: var(--text);
}
.alert--info .alert__icon {
  color: var(--info);
}

.alert--brand {
  background: var(--brand-tint);
  border-color: rgba(22, 163, 74, 0.2);
  color: var(--text);
}
.alert--brand .alert__icon {
  color: var(--brand);
}

.alert--success {
  background: rgba(52, 199, 89, 0.12);
  border-color: rgba(52, 199, 89, 0.22);
  color: var(--text);
}
.alert--success .alert__icon {
  color: var(--success);
}

.alert--warning {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.24);
  color: var(--text);
}
.alert--warning .alert__icon {
  color: var(--warning);
}

.alert--danger {
  background: rgba(255, 59, 48, 0.12);
  border-color: rgba(255, 59, 48, 0.22);
  color: var(--text);
}
.alert--danger .alert__icon {
  color: var(--danger);
}

.alert__icon {
  flex-shrink: 0;
  margin-top: 2px;
  display: grid;
  place-items: center;
}

.alert__body {
  flex: 1;
  min-width: 0;
}

.alert__title {
  font-weight: 700;
  margin-bottom: 2px;
  color: var(--text);
}

.alert__message {
  color: var(--text-secondary);
  line-height: 1.45;
}

.alert__actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.alert__close {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;
}
.alert__close:hover,
.alert__close:active {
  background: rgba(0, 0, 0, 0.06);
  color: var(--text);
}
</style>
