<template>
  <!-- Uzbekistan -->
  <svg
    v-if="code === 'uz'"
    class="flag"
    viewBox="0 0 30 20"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    role="img"
  >
    <rect width="30" height="6.5" fill="#0099B5" />
    <rect y="6.5" width="30" height="0.5" fill="#CE1126" />
    <rect y="7" width="30" height="6" fill="#FFFFFF" />
    <rect y="13" width="30" height="0.5" fill="#CE1126" />
    <rect y="13.5" width="30" height="6.5" fill="#1EB53A" />
    <!-- Crescent moon -->
    <circle cx="5" cy="3.3" r="1.5" fill="#FFFFFF" />
    <circle cx="5.6" cy="3.3" r="1.25" fill="#0099B5" />
    <!-- Stars (12 dots in 3 rows, simplified) -->
    <g fill="#FFFFFF">
      <circle cx="8.6" cy="1.8" r="0.28" />
      <circle cx="10.1" cy="1.8" r="0.28" />
      <circle cx="11.6" cy="1.8" r="0.28" />
      <circle cx="13.1" cy="1.8" r="0.28" />
      <circle cx="8.6" cy="3.3" r="0.28" />
      <circle cx="10.1" cy="3.3" r="0.28" />
      <circle cx="11.6" cy="3.3" r="0.28" />
      <circle cx="13.1" cy="3.3" r="0.28" />
      <circle cx="14.6" cy="3.3" r="0.28" />
      <circle cx="8.6" cy="4.8" r="0.28" />
      <circle cx="10.1" cy="4.8" r="0.28" />
      <circle cx="11.6" cy="4.8" r="0.28" />
    </g>
  </svg>

  <!-- Russia -->
  <svg
    v-else-if="code === 'ru'"
    class="flag"
    viewBox="0 0 30 20"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    role="img"
  >
    <rect width="30" height="6.67" fill="#FFFFFF" />
    <rect y="6.67" width="30" height="6.67" fill="#0039A6" />
    <rect y="13.33" width="30" height="6.67" fill="#D52B1E" />
  </svg>

  <!-- United Kingdom (Union Jack) -->
  <svg
    v-else-if="code === 'gb'"
    class="flag"
    viewBox="0 0 30 20"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    role="img"
  >
    <clipPath id="flag-gb-clip">
      <rect width="30" height="20" />
    </clipPath>
    <g clip-path="url(#flag-gb-clip)">
      <rect width="30" height="20" fill="#012169" />
      <!-- Saltire white (St Andrew + St Patrick base) -->
      <path d="M0 0 L30 20 M30 0 L0 20" stroke="#FFFFFF" stroke-width="3.5" />
      <!-- Saltire red (St Patrick) — clipped to half on each side -->
      <path d="M0 0 L30 20" stroke="#C8102E" stroke-width="1.4" stroke-dasharray="0,18,18,0" />
      <path d="M30 0 L0 20" stroke="#C8102E" stroke-width="1.4" stroke-dasharray="0,18,18,0" />
      <!-- Cross white (St George halo) -->
      <path d="M15 0 V20 M0 10 H30" stroke="#FFFFFF" stroke-width="5" />
      <!-- Cross red (St George) -->
      <path d="M15 0 V20 M0 10 H30" stroke="#C8102E" stroke-width="3" />
    </g>
  </svg>
</template>

<script setup lang="ts">
import type { FlagKey } from '../stores/settings'

defineProps<{
  code: FlagKey
}>()
</script>

<style scoped>
.flag {
  width: 100%;
  height: 100%;
  display: block;
  /* Ensure crisp edges on retina */
  shape-rendering: geometricPrecision;
}
</style>
