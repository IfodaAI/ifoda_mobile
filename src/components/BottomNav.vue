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

    <RouterLink
      class="item item--ai"
      :class="['item--ai--' + aiVariant, { active: isActive('/chat') }]"
      to="/chat"
      aria-label="Ifoda AI maslahat"
    >
      <svg viewBox="0 0 24 24" class="icon icon--ai" aria-hidden="true">
        <defs>
          <linearGradient id="navAiGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#00843D" />
            <stop offset="100%" stop-color="#F59E0B" />
          </linearGradient>
        </defs>
        <path
          d="M12 3v3M12 18v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M3 12h3M18 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"
          fill="none"
          :stroke="aiVariant === 'a' ? 'currentColor' : 'url(#navAiGrad)'"
          stroke-width="1.65"
          stroke-linecap="round"
        />
        <path
          d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"
          fill="none"
          :stroke="aiVariant === 'a' ? 'currentColor' : 'url(#navAiGrad)'"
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

// 🔧 PREVIEW: 'a', 'b' yoki 'c' ga o'zgartirib brauzerda ko'ring
const aiVariant = 'b' as 'a' | 'b' | 'c'

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>

<style scoped>
.nav {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(8px + var(--safe-area-inset-bottom, 0px));
  height: 60px;
  display: grid;
  grid-template-columns: 1fr 70px 1fr;
  align-items: center;
  padding: 0 14px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid rgba(15, 23, 42, 0.05);
  box-shadow:
    0 -4px 20px rgba(0, 0, 0, 0.04),
    0 8px 28px rgba(15, 23, 42, 0.09);
  backdrop-filter: blur(16px);
  z-index: 9000;
}

.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
  text-decoration: none;
  color: var(--color-muted);
  border-radius: 12px;
  transition: color 0.18s ease, transform 0.15s ease;
  position: relative;
}

.item:active:not(.item--ai) {
  transform: translateY(1px);
}

.item:not(.item--ai).active {
  color: var(--color-primary);
}

.item:not(.item--ai).active::after {
  content: '';
  position: absolute;
  bottom: 1px;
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
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.15px;
}

/* ================================================================
   AI TUGMA — uch variant. aiVariant o'zgaruvchisini o'zgartiring.
   ================================================================ */

.item--ai {
  justify-self: center;
  transition: transform 0.15s ease, box-shadow 0.18s ease;
}

.item--ai .icon--ai {
  width: 26px;
  height: 26px;
}

.item--ai .label--ai {
  margin-top: 2px;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.4px;
}

/* ---- A: Slim Pill — ko'tarilmagan, gradient fon, oq icon ---- */
.item--ai--a {
  min-width: 88px;
  height: 40px;
  border-radius: 999px;
  padding: 0 16px;
  background: linear-gradient(135deg, #00843D 0%, #10b981 100%);
  border: none;
  color: #fff;
  box-shadow: 0 4px 18px rgba(0, 132, 61, 0.32);
}

.item--ai--a:active {
  transform: scale(0.96);
}

/* ---- B: Gradient Icon — transparent fon, gradient ikonka ---- */
.item--ai--b {
  background: transparent;
  border: none;
  box-shadow: none;
  color: var(--color-primary);
  padding: 4px 8px;
  min-width: 70px;
}

.item--ai--b .label--ai {
  background: linear-gradient(135deg, #00843D 0%, #F59E0B 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.item--ai--b:active {
  transform: scale(0.93);
}

/* ---- C: Glow Tab — tepa chiziq + gradient icon, Apple uslubi ---- */
.item--ai--c {
  background: transparent;
  border: none;
  box-shadow: none;
  color: var(--color-primary);
  padding: 4px 8px;
  min-width: 70px;
}

.item--ai--c::before {
  content: '';
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 28px;
  height: 3px;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, #00843D, #F59E0B);
  box-shadow: 0 2px 8px rgba(0, 132, 61, 0.55);
}

.item--ai--c .label--ai {
  background: linear-gradient(135deg, #00843D 0%, #F59E0B 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.item--ai--c:active {
  transform: scale(0.93);
}
</style>
