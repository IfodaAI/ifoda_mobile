<template>
  <nav class="nav" role="navigation" aria-label="Pastki menyu">
    <RouterLink
      class="item"
      :class="{ active: isActive('/products') }"
      to="/products"
      aria-label="Mahsulotlar"
    >
      <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
        <path
          d="M7 10V7.5A2.5 2.5 0 0 1 9.5 5h5A2.5 2.5 0 0 1 17 7.5V10"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M6 10h12l-1 10H7L6 10Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
        <path
          d="M10 13v4M14 13v4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>
      <span class="label">Mahsulotlar</span>
    </RouterLink>

    <!-- AI: o‘rta “oltin hudud” — FAB o‘rniga pill ichida, panel bilan bir xil qavat -->
    <RouterLink
      class="item item--ai"
      :class="{ active: isActive('/chat') }"
      to="/chat"
      aria-label="Ifoda AI maslahat"
    >
      <svg viewBox="0 0 24 24" class="icon icon--ai" aria-hidden="true">
        <path
          d="M12 3v3M12 18v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M3 12h3M18 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"
          fill="none"
          stroke="currentColor"
          stroke-width="1.65"
          stroke-linecap="round"
        />
        <path
          d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.65"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="label label--ai">AI</span>
    </RouterLink>

    <RouterLink class="item" :class="{ active: isActive('/account') }" to="/account" aria-label="Hisob">
      <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
        <path
          d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M4.5 20.25c1.7-3.1 4.3-4.75 7.5-4.75s5.8 1.65 7.5 4.75"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="label">Hisob</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>

<style scoped>
.nav {
  position: fixed;
  left: 10px;
  right: 10px;
  bottom: calc(4px + var(--safe-area-inset-bottom, 0px));
  min-height: 64px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow:
    0 -4px 20px rgba(0, 0, 0, 0.05),
    0 8px 28px rgba(15, 23, 42, 0.10);
  backdrop-filter: blur(14px);
  z-index: 9000;
}

.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 8px 6px;
  text-decoration: none;
  color: var(--color-muted);
  border-radius: 14px;
  transition:
    color 0.18s ease,
    transform 0.15s ease;
  position: relative;
}

.item:active {
  transform: translateY(1px);
}

/* Rang o'zgaradi, fon yo'q — minimalist uslub */
.item:not(.item--ai).active {
  background: transparent;
  color: var(--color-primary);
}

/* Faol holat uchun kichik dot-indicator */
.item:not(.item--ai).active::after {
  content: '';
  position: absolute;
  bottom: 0px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-primary);
}

.icon {
  width: 22px;
  height: 22px;
}

.label {
  margin-top: 2px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

/* --- markaziy AI: doim solid yashil, oq icon --- */
.item--ai {
  padding: 10px 20px 8px;
  min-width: 84px;
  border-radius: 999px;
  border: none;
  background: var(--color-primary);
  color: #fff;
  box-shadow: 0 4px 18px rgba(5, 150, 105, 0.35);
}

.item--ai:not(.active) {
  background: var(--color-primary-600);
  box-shadow: 0 3px 12px rgba(4, 120, 87, 0.28);
  color: #fff;
}

.item--ai .icon--ai {
  width: 26px;
  height: 26px;
}

.item--ai .label--ai {
  margin-top: 4px;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.35px;
}

.item--ai.active {
  background: linear-gradient(145deg, var(--color-primary) 0%, var(--color-primary-600) 100%);
  color: #fff;
  box-shadow:
    0 8px 24px rgba(5, 150, 105, 0.40),
    inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
</style>
