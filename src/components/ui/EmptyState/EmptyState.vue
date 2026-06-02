<template>
  <div class="es" :class="`es--${size}`">
    <div v-if="$slots.icon || icon" class="es__icon" :class="`es__icon--${tone}`">
      <slot name="icon">
        <component :is="icon" v-if="icon" />
      </slot>
    </div>

    <h3 v-if="title" class="es__title">{{ title }}</h3>
    <p v-if="message" class="es__message">{{ message }}</p>
    <div v-if="$slots.default" class="es__body"><slot /></div>

    <div v-if="$slots.actions" class="es__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Component, FunctionalComponent } from 'vue'

withDefaults(
  defineProps<{
    title?: string
    message?: string
    icon?: Component | FunctionalComponent
    tone?: 'brand' | 'neutral' | 'danger' | 'warning'
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    tone: 'brand',
    size: 'md',
  },
)
</script>

<style scoped>
.es {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 24px;
  color: var(--text);
}
.es--sm {
  padding: 20px 16px;
}
.es--lg {
  padding: 48px 32px;
}

.es__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  margin-bottom: 16px;
  color: var(--brand);
  background: var(--brand-tint);
}
.es--sm .es__icon {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}
.es--lg .es__icon {
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
}

.es__icon > :deep(svg) {
  width: 50%;
  height: 50%;
}

.es__icon--neutral {
  background: var(--surface-container-high, rgba(120, 120, 128, 0.12));
  color: var(--text-tertiary);
}
.es__icon--danger {
  background: rgba(255, 59, 48, 0.12);
  color: var(--danger);
}
.es__icon--warning {
  background: rgba(245, 158, 11, 0.14);
  color: var(--warning);
}

.es__title {
  font: var(--text-headline, var(--text-title-md));
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
  margin: 0 0 6px;
  letter-spacing: -0.01em;
}
.es--lg .es__title {
  font-size: 20px;
}

.es__message {
  font: var(--text-callout, var(--text-body-md));
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.45;
  max-width: 320px;
}

.es__body {
  margin-top: 14px;
  width: 100%;
}

.es__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
  width: 100%;
  max-width: 280px;
}
</style>
