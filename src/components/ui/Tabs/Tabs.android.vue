<template>
  <div class="tabs" role="tablist">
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
      <span class="tabs__label">{{ t.label }}</span>
    </button>
    <span class="tabs__indicator" :style="indicatorStyle" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
import { ref, onMounted, nextTick, watch } from 'vue'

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
  // M3 indicator hugs the label, ~36px width centered under the tab
  const labelWidth = Math.min(el.offsetWidth - 16, 64)
  const left = el.offsetLeft + (el.offsetWidth - labelWidth) / 2
  indicatorStyle.value = {
    width: `${labelWidth}px`,
    transform: `translateX(${left}px)`,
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
/* M3 Primary Tabs: full-width, underline indicator, secondary text color */
.tabs {
  position: relative;
  display: flex;
  background: var(--surface);
  border-bottom: 1px solid var(--separator);
}

.tabs__btn {
  flex: 1;
  padding: 14px 16px;
  background: transparent;
  border: none;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.1px;
  color: var(--text-secondary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 200ms var(--ease-emphasized),
    background-color 180ms var(--ease-emphasized);
  position: relative;
}
.tabs__btn:hover {
  background: var(--surface-container-low);
}
.tabs__btn--active {
  color: var(--brand);
}

.tabs__label {
  white-space: nowrap;
}

.tabs__indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--brand);
  border-radius: 3px 3px 0 0;
  transition:
    transform 280ms var(--ease-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    width 280ms var(--ease-emphasized);
}
</style>
