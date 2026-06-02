<template>
  <header class="tb" :class="{ 'tb--large': large, 'tb--transparent': transparent }">
    <div class="tb__bar">
      <div class="tb__leading">
        <slot name="leading">
          <button
            v-if="showBack"
            type="button"
            class="tb__back"
            :aria-label="backLabel"
            @click="$emit('back')"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span v-if="backLabel" class="tb__back-label">{{ backLabel }}</span>
          </button>
        </slot>
      </div>

      <div v-if="!large" class="tb__center">
        <slot name="title">
          <span class="tb__title">{{ title }}</span>
        </slot>
      </div>

      <div class="tb__trailing">
        <slot name="trailing" />
      </div>
    </div>

    <div v-if="large" class="tb__large-title">
      <slot name="title">
        <h1 class="tb__large-text">{{ title }}</h1>
      </slot>
    </div>
  </header>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    showBack?: boolean
    backLabel?: string
    large?: boolean
    transparent?: boolean
  }>(),
  {
    showBack: false,
    large: false,
    transparent: false,
  },
)

defineEmits<{ back: [] }>()
</script>

<style scoped>
.tb {
  position: sticky;
  top: 0;
  z-index: 50;
  padding-top: var(--safe-top, 0);
  background: var(--surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow: 0 0.5px 0 var(--separator);
}

.tb--transparent {
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
}

.tb__bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 44px;
  padding: 0 8px;
  gap: 8px;
}

.tb__leading {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.tb__center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 0;
}

.tb__trailing {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
}

.tb__title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* ---------- iOS back button (with optional label) ---------- */
.tb__back {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: transparent;
  border: none;
  padding: 6px 8px;
  color: var(--brand);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: inherit;
  font-size: 17px;
  border-radius: 6px;
  transition: opacity 150ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.tb__back:active {
  opacity: 0.55;
}
.tb__back-label {
  letter-spacing: -0.01em;
}

/* ---------- iOS large title (slides under inline title on scroll) ---------- */
.tb--large {
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
}
.tb__large-title {
  padding: 6px 20px 14px;
}
.tb__large-text {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 41px;
  letter-spacing: -0.024em;
  color: var(--text);
  margin: 0;
}
</style>
