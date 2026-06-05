<template>
  <nav class="bn" role="navigation" :aria-label="ariaLabel">
    <component
      :is="item.to ? 'router-link' : 'button'"
      v-for="(item, idx) in items"
      :key="item.key ?? item.label ?? idx"
      :to="item.to"
      :type="item.to ? undefined : 'button'"
      class="bn__item"
      :class="{ 'bn__item--active': isActive(item, idx), 'bn__item--fab': item.fab }"
      :aria-label="item.label"
      @click="onClick(item, idx)"
    >
      <span class="bn__indicator">
        <span class="bn__icon-wrap">
          <component
            :is="(isActive(item, idx) && item.iconActive) || item.icon"
            v-if="item.icon"
            class="bn__icon"
          />
          <slot v-else :name="`icon-${item.key ?? idx}`" :active="isActive(item, idx)" />
        </span>
      </span>
      <span v-if="item.label && !item.hideLabel" class="bn__label">{{ item.label }}</span>
    </component>
  </nav>
</template>

<script setup lang="ts" generic="T extends BottomNavItem">
import type { Component, FunctionalComponent } from 'vue'

export interface BottomNavItem {
  key?: string
  label?: string
  hideLabel?: boolean
  to?: string | object
  active?: boolean
  icon?: Component | FunctionalComponent
  iconActive?: Component | FunctionalComponent
  fab?: boolean
}

const props = withDefaults(
  defineProps<{
    items: T[]
    modelValue?: number
    ariaLabel?: string
  }>(),
  {
    ariaLabel: 'Pastki menyu',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  select: [item: T, index: number]
}>()

function isActive(item: T, idx: number) {
  if (item.active !== undefined) return item.active
  if (props.modelValue !== undefined) return props.modelValue === idx
  return false
}

function onClick(item: T, idx: number) {
  emit('update:modelValue', idx)
  emit('select', item, idx)
}
</script>

<style scoped>
/* ===== Material 3 Navigation Bar =====
 * Pill-shaped active indicator (M3 signature), 80dp total height,
 * solid surface-container.
 */
.bn {
  /* Static — sits in the flex column shell, NOT fixed. Android 15+ (SDK 35+)
     enforces edge-to-edge; setNavigationBarColor is a no-op and the WebView
     extends under the gesture bar. We reserve safe-bottom inside .bn so the
     icons sit above the system gesture strip. */
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 0;
  padding: 0 0 var(--safe-bottom, 0px);
  /* Material 3 — neutral tonal surface (token already carries subtle brand tinge) */
  background: var(--surface-container, var(--bg-elevated));
  border-top: 1px solid var(--separator, rgba(0, 0, 0, 0.06));
  /* Material 3 elevation level 2 */
  box-shadow:
    0 1px 2px color-mix(in srgb, #000 16%, transparent),
    0 2px 6px color-mix(in srgb, #000 10%, transparent);
  z-index: 90;
}

/* Dark mode: deeper surface + adjusted shadow contrast */
:root[data-theme='dark'] .bn {
  background: var(--surface-container, var(--bg-elevated));
  border-top: 1px solid var(--separator, rgba(255, 255, 255, 0.08));
  box-shadow:
    0 -2px 12px rgba(0, 0, 0, 0.28),
    0 2px 8px rgba(0, 0, 0, 0.34);
}

.bn__item {
  flex: 1;
  min-width: 0;
  min-height: 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 12px 4px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-tertiary);
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 280ms var(--ease-emphasized),
    color 220ms var(--ease-emphasized);
}

/* ---------- M3 pill indicator (signature) ---------- */
.bn__indicator {
  position: relative;
  display: grid;
  place-items: center;
  width: 56px;
  height: 32px;
  border-radius: 16px;
  background: transparent;
  transition:
    background-color 280ms var(--ease-emphasized),
    transform 320ms var(--ease-emphasized);
}

.bn__item--active {
  /* Material 3: no full-cell fill — only the pill indicator around the icon. */
  background: transparent;
  color: var(--brand);
}
.bn__item--active .bn__indicator {
  background: var(--brand);
}
.bn__item--active .bn__label {
  font-weight: 600;
}

.bn__icon-wrap {
  display: grid;
  place-items: center;
}
.bn__icon {
  width: 24px;
  height: 24px;
  transition:
    transform 220ms var(--ease-emphasized),
    color 220ms var(--ease-emphasized);
}
.bn__item--active .bn__icon {
  color: var(--text-on-brand, #fff);
  transform: scale(1.05);
}

.bn__label {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  line-height: 14px;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: font-weight 200ms var(--ease-emphasized);
}

/* ---------- FAB-style center item (M3 expressive FAB on nav bar) ---------- */
.bn__item--fab {
  flex: 0 0 auto;
  align-self: center;
  width: 64px;
  height: 64px;
  min-height: 0; /* override .bn__item's 72px so cell is a true square */
  min-width: 64px;
  padding: 0; /* override .bn__item's 12px 4px */
  margin: -22px 8px 0;
  border-radius: 22px;
  background: linear-gradient(
    180deg,
    var(--brand-soft) 0%,
    var(--brand) 55%,
    var(--brand-hover) 100%
  );
  color: var(--text-on-brand) !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.18) inset,
    0 10px 24px -6px var(--brand-tint-strong),
    var(--elev-3);
}
.bn__item--fab .bn__indicator {
  width: auto;
  height: auto;
  background: transparent !important;
}
.bn__item--fab .bn__icon {
  width: 28px;
  height: 28px;
}
.bn__item--fab .bn__label {
  display: none;
}
.bn__item--fab:active {
  transform: scale(0.96);
  transition: transform 120ms var(--ease-emphasized);
}

@media (prefers-reduced-motion: reduce) {
  .bn__item,
  .bn__indicator,
  .bn__icon {
    transition: none;
  }
}
</style>
