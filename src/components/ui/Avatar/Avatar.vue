<template>
  <span
    class="avatar"
    :class="[`avatar--${size}`, `avatar--${shape}`, { 'avatar--ring': ring }]"
    :style="bgStyle"
    role="img"
    :aria-label="alt || name"
  >
    <img v-if="src && !errored" :src="src" :alt="alt || name || ''" @error="errored = true" />
    <span v-else-if="initials" class="avatar__initials">{{ initials }}</span>
    <slot v-else>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20c1.7-3.1 4.3-4.75 7.5-4.75s5.8 1.65 7.5 4.75" />
      </svg>
    </slot>

    <span
      v-if="status"
      class="avatar__status"
      :class="`avatar__status--${status}`"
      aria-hidden="true"
    />
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string
    name?: string
    alt?: string
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    shape?: 'circle' | 'square'
    /** Background color when no image — auto-derived from name if not given. */
    bgColor?: string
    /** Status dot (online/away/offline). */
    status?: 'online' | 'away' | 'offline'
    /** Ring around the avatar (active/highlighted user). */
    ring?: boolean
  }>(),
  {
    size: 'md',
    shape: 'circle',
    ring: false,
  },
)

const errored = ref(false)

const initials = computed(() => {
  if (!props.name) return ''
  const parts = props.name.trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase()).join('')
})

// Deterministic color from name — same name = same color
const palette = [
  '#16A34A',
  '#15803D',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#EA580C',
  '#0891B2',
  '#475569',
  '#0D9488',
  '#9333EA',
]
const bgStyle = computed(() => {
  if (props.src && !errored.value) return undefined
  if (props.bgColor) return { background: props.bgColor }
  if (!props.name) return undefined
  let hash = 0
  for (let i = 0; i < props.name.length; i++) hash = (hash * 31 + props.name.charCodeAt(i)) | 0
  return { background: palette[Math.abs(hash) % palette.length] }
})
</script>

<style scoped>
.avatar {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  overflow: visible;
  background: var(--brand-tint);
  color: var(--brand);
  font-family: var(--font-sans);
  font-weight: 600;
  letter-spacing: 0.02em;
  user-select: none;
}
.avatar > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
.avatar > .avatar__initials,
.avatar > svg {
  color: inherit;
  z-index: 1;
  width: 60%;
  height: 60%;
}
.avatar__initials {
  display: grid;
  place-items: center;
  color: #ffffff;
}
.avatar > * {
  border-radius: inherit;
}

/* ---------- Sizes ---------- */
.avatar--xs {
  width: 24px;
  height: 24px;
  font-size: 10px;
}
.avatar--sm {
  width: 32px;
  height: 32px;
  font-size: 13px;
}
.avatar--md {
  width: 40px;
  height: 40px;
  font-size: 15px;
}
.avatar--lg {
  width: 56px;
  height: 56px;
  font-size: 20px;
}
.avatar--xl {
  width: 80px;
  height: 80px;
  font-size: 28px;
}

/* ---------- Shapes ---------- */
.avatar--circle {
  border-radius: 50%;
  overflow: hidden;
}
.avatar--square {
  border-radius: var(--radius-md);
  overflow: hidden;
}

/* Re-show overflow for ring / status — they live outside */
.avatar--ring,
.avatar:has(.avatar__status) {
  overflow: visible;
}
.avatar--ring > img,
.avatar--ring > .avatar__initials,
.avatar--ring > svg {
  border-radius: inherit;
}

/* ---------- Ring (active/highlighted) ---------- */
.avatar--ring::before {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: inherit;
  border: 2px solid var(--brand);
  pointer-events: none;
}

/* ---------- Status dot ---------- */
.avatar__status {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 30%;
  height: 30%;
  min-width: 8px;
  min-height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--bg-elevated);
}
.avatar__status--online {
  background: var(--success);
}
.avatar__status--away {
  background: var(--warning);
}
.avatar__status--offline {
  background: var(--text-quaternary);
}
</style>
