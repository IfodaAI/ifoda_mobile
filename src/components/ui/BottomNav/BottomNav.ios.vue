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
      <span class="bn__icon-wrap">
        <component
          :is="(isActive(item, idx) && item.iconActive) || item.icon"
          v-if="item.icon"
          class="bn__icon"
        />
        <slot v-else :name="`icon-${item.key ?? idx}`" :active="isActive(item, idx)" />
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
  /** Active tab is the one matching the current path; this lets you override. */
  active?: boolean
  icon?: Component | FunctionalComponent
  iconActive?: Component | FunctionalComponent
  /** Marks the center FAB-style tab (e.g. AI button). */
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
/* ===== iOS Liquid Glass Tab Bar =====
 * Floating pill, blur background, deep specular glow on the FAB-style center.
 */
.bn {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(8px + var(--safe-bottom, 0px));
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 4px;
  min-height: 60px;
  padding: 6px 12px;
  border-radius: 24px;
  background: var(--surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow:
    0 0 0 0.5px var(--separator) inset,
    var(--shadow-md);
  z-index: 90;
}

.bn__item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px 8px;
  background: transparent;
  border: none;
  border-radius: 14px;
  color: var(--text-tertiary);
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 150ms var(--ease-apple);
}

.bn__item:active:not(.bn__item--fab) {
  transform: scale(0.94);
}

.bn__item--active {
  color: var(--brand);
}
.bn__item--active::after {
  content: '';
  position: absolute;
  bottom: 1px;
  left: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--brand);
  transform: translateX(-50%);
}

.bn__icon-wrap {
  display: grid;
  place-items: center;
}
.bn__icon {
  width: 22px;
  height: 22px;
}

.bn__label {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1px;
}

/* ---------- FAB center item (e.g., AI) ---------- */
.bn__item--fab {
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  margin-top: -18px;
  border-radius: 50%;
  background: linear-gradient(
    180deg,
    var(--brand-soft) 0%,
    var(--brand) 60%,
    var(--brand-hover) 100%
  );
  color: var(--text-on-brand) !important;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 8px 24px -6px var(--brand-tint-strong),
    var(--shadow-md);
}
.bn__item--fab::after {
  content: none !important;
}
.bn__item--fab .bn__icon {
  width: 26px;
  height: 26px;
}
.bn__item--fab .bn__label {
  display: none;
}
.bn__item--fab:active {
  transform: scale(0.94);
}

@media (prefers-reduced-motion: reduce) {
  .bn__item,
  .bn__item--fab {
    transition: none;
  }
  .bn__item:active {
    transform: none;
  }
}
</style>
