<template>
  <header
    class="tb"
    :class="{ 'tb--large': large, 'tb--transparent': transparent, 'tb--scrolled': scrolled }"
  >
    <div class="tb__bar">
      <div class="tb__leading">
        <slot name="leading">
          <button
            v-if="showBack"
            type="button"
            class="tb__back"
            aria-label="Orqaga"
            @click="$emit('back')"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="20" y1="12" x2="4" y2="12" />
              <polyline points="10 18 4 12 10 6" />
            </svg>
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
    /** When true, applies elevated surface (use when content scrolled under). */
    scrolled?: boolean
  }>(),
  {
    showBack: false,
    large: false,
    transparent: false,
    scrolled: false,
  },
)

defineEmits<{ back: [] }>()
</script>

<style scoped>
/* ===== Material 3 Top App Bar =====
 * M3 small: 64dp, single line, left-aligned title.
 * M3 medium/large: extends to 112dp / 152dp, title bumps below.
 * Scroll behavior: changes surface tint when content scrolled under.
 */
.tb {
  /* Static — body is locked and #app is a flex column, so the bar naturally
     occupies its own row at the top without fixed/sticky positioning. The
     native status bar sits ABOVE this row (overlaysWebView: false), so no
     safe-top padding is needed inside the bar. */
  position: relative;
  z-index: 50;
  flex: 0 0 auto;
  background: var(--surface);
  transition:
    background-color 200ms var(--ease-emphasized),
    box-shadow 200ms var(--ease-emphasized);
}

.tb--scrolled {
  background: var(--surface-container, var(--bg-elevated));
  box-shadow: var(--elev-1);
}

.tb--transparent {
  background: transparent;
  box-shadow: none;
}

.tb__bar {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  min-height: 64px;
  padding: 8px 4px 8px 12px;
  gap: 4px;
}

.tb__leading,
.tb__trailing {
  display: flex;
  align-items: center;
}
.tb__trailing {
  justify-self: end;
  gap: 0;
}

.tb__center {
  min-width: 0;
  /* M3: left-aligned title (no large variant) */
  padding-left: 4px;
}

.tb__title {
  font-family: var(--font-sans);
  font-size: 22px;
  font-weight: 400;
  line-height: 28px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

/* ---------- M3 back IconButton ---------- */
.tb__back {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  color: var(--text);
  cursor: pointer;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 200ms var(--ease-emphasized);
}
.tb__back:hover {
  background: var(--surface-container-high);
}
.tb__back:active {
  background: var(--brand-tint);
  color: var(--brand);
}

/* ---------- M3 large title (top app bar — large) ---------- */
.tb--large {
  /* M3 large top bar — title sits below the leading/trailing row */
}
.tb__large-title {
  padding: 8px 16px 28px;
}
.tb__large-text {
  /* M3 headline-medium */
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 400;
  line-height: 36px;
  color: var(--text);
  margin: 0;
}
</style>
