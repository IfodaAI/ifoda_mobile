<template>
  <div class="tabs" role="tablist">
    <span class="tabs__indicator" :style="indicatorStyle" aria-hidden="true" />
    <button
      v-for="(t, i) in items"
      :key="String(t.value)"
      ref="btnsRef"
      type="button"
      role="tab"
      :aria-selected="modelValue === t.value"
      class="tabs__btn"
      :class="{ 'tabs__btn--active': modelValue === t.value }"
      @click="select(t.value)"
    >
      {{ t.label }}
    </button>
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
import { ref, computed, onMounted, nextTick, watch } from 'vue'

interface Tab {
  label: string
  value: T
}

const props = defineProps<{ modelValue: T; items: Tab[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: T] }>()

const btnsRef = ref<HTMLButtonElement[]>([])
const indicatorStyle = ref<{ width: string; transform: string }>({
  width: '0px',
  transform: 'translateX(0)',
})

function updateIndicator() {
  const idx = props.items.findIndex((t) => t.value === props.modelValue)
  const el = btnsRef.value[idx]
  if (!el) return
  indicatorStyle.value = {
    width: `${el.offsetWidth}px`,
    transform: `translateX(${el.offsetLeft}px)`,
  }
}

function select(v: T) {
  emit('update:modelValue', v)
}

onMounted(async () => {
  await nextTick()
  updateIndicator()
})
watch(
  () => props.modelValue,
  async () => {
    await nextTick()
    updateIndicator()
  },
)
watch(
  () => props.items.length,
  async () => {
    await nextTick()
    updateIndicator()
  },
)
</script>

<style scoped>
/* iOS Segmented Control: pill background, sliding white thumb */
.tabs {
  position: relative;
  display: inline-flex;
  background: var(--surface-container-high, rgba(120, 120, 128, 0.16));
  border-radius: var(--radius-sm);
  padding: 2px;
  isolation: isolate;
}

.tabs__indicator {
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  background: var(--bg-elevated);
  border-radius: 8px;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.1),
    0 0.5px 0 var(--separator) inset;
  transition:
    transform 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    width 280ms var(--ease-apple);
  z-index: 0;
}

.tabs__btn {
  position: relative;
  z-index: 1;
  flex: 1;
  padding: 7px 14px;
  background: transparent;
  border: none;
  font: var(--text-subhead);
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 200ms var(--ease-apple);
  white-space: nowrap;
}
.tabs__btn--active {
  color: var(--text);
}
.tabs__btn:active:not(.tabs__btn--active) {
  opacity: 0.6;
}
</style>
