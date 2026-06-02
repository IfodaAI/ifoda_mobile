<template>
  <button
    class="btb"
    :class="{ 'btb--has-items': count > 0 }"
    type="button"
    @click="go"
    aria-label="Savat"
  >
    <ShoppingCartIcon class="btb__icon" :size="24" />
    <Transition name="btb-badge">
      <span v-if="count > 0" :key="count" class="btb__badge" aria-label="Savatdagi son">
        {{ count > 99 ? '99+' : count }}
      </span>
    </Transition>
  </button>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import ShoppingCartIcon from './icons/ShoppingCartIcon.vue'

const router = useRouter()
const cart = useCartStore()

onMounted(async () => {
  await cart.ensureLoaded()
})

const count = computed(() => cart.totalCount)

function go() {
  router.push('/basket')
}
</script>

<style scoped>
.btb {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: grid;
  place-items: center;
  color: var(--text);
  -webkit-tap-highlight-color: transparent;
  /* Reserve space for the badge so it doesn't get clipped by TopBar */
  overflow: visible;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.btb:active {
  transform: scale(0.92);
  background: color-mix(in srgb, var(--text) 8%, transparent);
}

/* Subtle tint hint when items present */
.btb--has-items {
  background: color-mix(in srgb, var(--brand) 8%, transparent);
}
.btb--has-items:active {
  background: color-mix(in srgb, var(--brand) 16%, transparent);
}

.btb__icon {
  display: flex;
  color: var(--text);
}
.btb--has-items .btb__icon {
  color: var(--brand);
}

.btb__badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  font-family: var(--font-display, var(--font-sans));
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 3px 10px color-mix(in srgb, var(--brand) 45%, transparent),
    0 0 0 2.5px var(--surface, var(--bg));
  pointer-events: none;
}

/* Badge appear/update animation — bigger pop for more presence */
.btb-badge-enter-active,
.btb-badge-leave-active {
  transition:
    opacity 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.btb-badge-enter-from {
  opacity: 0;
  transform: scale(0.3) rotate(-8deg);
}
.btb-badge-leave-to {
  opacity: 0;
  transform: scale(0.6);
}
</style>
