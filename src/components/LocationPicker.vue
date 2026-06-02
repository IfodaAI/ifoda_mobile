<template>
  <div class="location-picker">
    <!-- Actions -->
    <div class="actions">
      <button
        class="action-btn primary"
        :class="{ loading: locating }"
        :disabled="locating"
        @click="useMyLocation"
      >
        <svg
          v-if="!locating"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        <span class="spinner" v-else />
        <span>{{ locating ? 'Topilyapti...' : 'Mening joyim' }}</span>
      </button>
      <button class="action-btn ghost" @click="clearAll">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
        <span>Tozalash</span>
      </button>
    </div>

    <!-- Map -->
    <div class="map-wrapper">
      <div ref="mapEl" class="map" />
      <div class="map-overlay" v-if="!hasCoords">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
        <span>Xaritada joy tanlang</span>
      </div>
    </div>

    <!-- Permission/error warning -->
    <Transition name="lp-warn">
      <div v-if="locationError" class="warn" role="alert">
        <svg
          class="warn-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="13" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <div class="warn-text">
          <p class="warn-title">{{ locationError.title }}</p>
          <p class="warn-msg">{{ locationError.message }}</p>
        </div>
        <button class="warn-close" type="button" aria-label="Yopish" @click="locationError = null">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </Transition>

    <!-- Coords -->
    <div class="coords-row" :class="{ active: hasCoords }">
      <div class="coord-item">
        <span class="coord-label">LAT</span>
        <span class="coord-value">{{ latStr }}</span>
      </div>
      <div class="coord-divider" />
      <div class="coord-item">
        <span class="coord-label">LON</span>
        <span class="coord-value">{{ lngStr }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Geolocation } from '@capacitor/geolocation'
import * as L from 'leaflet'
// Scope the CSS to this component's chunk so map styles don't inflate the
// initial app bundle. The same import in BranchMapPreview is deduped by Vite.
import 'leaflet/dist/leaflet.css'
import { nominatimReverseGeocode } from '../utils/nominatim'

const props = defineProps<{
  lat?: string
  lng?: string
}>()

const emit = defineEmits<{
  change: [v: { lat: string; lng: string; address?: string }]
  clear: []
}>()

const mapEl = ref<HTMLDivElement | null>(null)
const locating = ref(false)
const locationError = ref<{ title: string; message: string } | null>(null)

let map: L.Map | null = null
let marker: L.Marker | null = null

const DEFAULT_LAT = 41.015443
const DEFAULT_LNG = 71.629846

const latNum = computed(() => Number(props.lat))
const lngNum = computed(() => Number(props.lng))
const hasCoords = computed(() => Number.isFinite(latNum.value) && Number.isFinite(lngNum.value))

const latStr = computed(() => (hasCoords.value ? latNum.value.toFixed(6) : '—'))
const lngStr = computed(() => (hasCoords.value ? lngNum.value.toFixed(6) : '—'))

const customIcon = L.divIcon({
  className: 'lp-pin-wrap',
  html: `<div class="lp-pin"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 22],
})

function setMarker(lat: number, lng: number) {
  if (!map) return
  const ll = L.latLng(lat, lng)
  if (!marker) {
    marker = L.marker(ll, { draggable: true, icon: customIcon })
    marker.addTo(map)
    marker.on('dragend', async () => {
      const pos = marker!.getLatLng()
      const addr = await nominatimReverseGeocode(pos.lat, pos.lng)
      emit('change', { lat: String(pos.lat), lng: String(pos.lng), address: addr ?? undefined })
    })
  } else {
    marker.setLatLng(ll)
  }
  map.setView(ll, Math.max(map.getZoom(), 15))
}

async function useMyLocation() {
  locating.value = true
  locationError.value = null
  try {
    const perm = await Geolocation.requestPermissions()
    const granted = perm?.location === 'granted' || perm?.coarseLocation === 'granted'
    if (perm && !granted) {
      locationError.value = {
        title: 'Joylashuvga ruxsat berilmagan',
        message:
          "Telefon sozlamalaridan ilova uchun GPS ruxsatini yoqing yoki manzilni qo'lda kiriting / xaritadan tanlang.",
      }
      return
    }

    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 5000,
    })
    const { latitude: lat, longitude: lng } = pos.coords
    const addr = await nominatimReverseGeocode(lat, lng)
    setMarker(lat, lng)
    emit('change', { lat: String(lat), lng: String(lng), address: addr ?? undefined })
  } catch (e: unknown) {
    const err = e as { code?: number; message?: string }
    const code = err?.code
    const msg = (err?.message || '').toLowerCase()

    if (
      code === 1 ||
      msg.includes('denied') ||
      msg.includes('permission') ||
      msg.includes('not authorized')
    ) {
      locationError.value = {
        title: 'Joylashuvga ruxsat berilmagan',
        message:
          "Telefon sozlamalaridan ilova uchun GPS ruxsatini yoqing yoki manzilni qo'lda kiriting / xaritadan tanlang.",
      }
    } else if (code === 3 || msg.includes('timeout')) {
      locationError.value = {
        title: 'Joylashuv aniqlanmadi',
        message:
          "Vaqt tugadi. GPS signali zaif bo'lishi mumkin. Qaytadan urinib ko'ring yoki manzilni xaritadan tanlang.",
      }
    } else if (code === 2 || msg.includes('unavailable') || msg.includes('position')) {
      locationError.value = {
        title: 'GPS mavjud emas',
        message:
          "Qurilmangizda joylashuv xizmati o'chirilgan yoki ishlamayapti. Sozlamalardan yoqing.",
      }
    } else {
      locationError.value = {
        title: 'Xatolik',
        message: "Joylashuvni olib bo'lmadi. Qaytadan urinib ko'ring.",
      }
    }
  } finally {
    locating.value = false
  }
}

function clearAll() {
  if (marker) {
    marker.remove()
    marker = null
  }
  map?.setView([DEFAULT_LAT, DEFAULT_LNG], 12)
  emit('clear')
}

onMounted(() => {
  if (!mapEl.value) return
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: true })

  const startLat = Number.isFinite(latNum.value) ? latNum.value : DEFAULT_LAT
  const startLng = Number.isFinite(lngNum.value) ? lngNum.value : DEFAULT_LNG
  map.setView([startLat, startLng], 12)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap',
  }).addTo(map)

  map.on('click', async (e: L.LeafletMouseEvent) => {
    const { lat, lng } = e.latlng
    setMarker(lat, lng)
    const addr = await nominatimReverseGeocode(lat, lng)
    emit('change', { lat: String(lat), lng: String(lng), address: addr ?? undefined })
  })

  if (hasCoords.value) setMarker(latNum.value, lngNum.value)
  setTimeout(() => map?.invalidateSize(), 0)
})

watch([latNum, lngNum], ([la, ln]) => {
  if (!map || !Number.isFinite(la) || !Number.isFinite(ln)) return
  setMarker(la, ln)
})

onUnmounted(() => {
  try {
    map?.remove()
  } catch {}
  map = null
  marker = null
})
</script>

<style scoped>
.location-picker {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Actions */
.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid var(--separator);
  background: var(--bg-elevated);
  font-family: var(--font-sans);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
  cursor: pointer;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    border-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.action-btn:active {
  transform: scale(0.97);
}
.action-btn svg {
  width: 16px;
  height: 16px;
}

/* Primary: "Mening joyim" — brand-filled */
.action-btn.primary {
  flex: 1;
  background: var(--brand);
  border-color: var(--brand);
  color: var(--text-on-brand, #fff);
  box-shadow: 0 3px 12px color-mix(in srgb, var(--brand) 26%, transparent);
}
.action-btn.primary:hover,
.action-btn.primary:focus-visible {
  background: var(--brand-hover, var(--brand));
  border-color: var(--brand-hover, var(--brand));
}

/* Ghost: "Tozalash" — secondary outlined */
.action-btn.ghost {
  color: var(--text-secondary);
}
.action-btn.ghost:hover,
.action-btn.ghost:active {
  background: color-mix(in srgb, var(--text) 5%, var(--bg-elevated));
  color: var(--text);
}

.action-btn:disabled {
  opacity: 0.55;
  cursor: progress;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid color-mix(in srgb, var(--text-on-brand, #fff) 35%, transparent);
  border-top-color: var(--text-on-brand, #fff);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Map */
.map-wrapper {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--separator);
  /* Contain Leaflet's z-index hierarchy (controls can reach z-index 1000)
     so it never punches through the sticky TopBar on iOS Safari. */
  isolation: isolate;
  z-index: 0;
  /* Force its own compositing layer to avoid backdrop-filter bleed-through
     interactions with Leaflet's transformed tile layers on WebKit. */
  transform: translateZ(0);
}

.map {
  height: 220px;
  width: 100%;
}

.map-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: color-mix(in srgb, var(--surface) 76%, transparent);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  pointer-events: none;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

/* Permission / error warning */
.warn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 12px 12px 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--danger) 12%, var(--bg-elevated));
  border: 1px solid color-mix(in srgb, var(--danger) 30%, var(--separator));
}

.warn-icon {
  width: 20px;
  height: 20px;
  color: var(--danger);
  flex-shrink: 0;
  margin-top: 1px;
}

.warn-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.warn-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
}

.warn-msg {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--text-secondary);
}

.warn-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 8px;
  cursor: pointer;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    color 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.warn-close:active {
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text);
}
.warn-close svg {
  width: 14px;
  height: 14px;
}

/* Warning enter/leave */
.lp-warn-enter-active,
.lp-warn-leave-active {
  transition:
    opacity 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    max-height 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  overflow: hidden;
}
.lp-warn-enter-from,
.lp-warn-leave-to {
  opacity: 0;
  transform: translateY(-4px);
  max-height: 0;
}
.lp-warn-enter-to,
.lp-warn-leave-from {
  max-height: 120px;
}

/* Coords */
.coords-row {
  display: flex;
  align-items: stretch;
  border: 1px solid var(--separator);
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-elevated);
  transition:
    border-color 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

.coords-row.active {
  border-color: color-mix(in srgb, var(--brand) 35%, var(--separator));
  background: color-mix(in srgb, var(--brand) 6%, var(--bg-elevated));
}

.coord-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  min-width: 0;
}

.coord-label {
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--text-tertiary, var(--text-secondary));
}

.coord-value {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 13px;
  color: var(--text);
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coord-divider {
  width: 1px;
  background: var(--separator);
  flex-shrink: 0;
}

:deep(.lp-pin-wrap) {
  background: transparent;
  border: none;
}

:deep(.lp-pin) {
  width: 22px;
  height: 22px;
  border-radius: 50% 50% 50% 0;
  background: var(--brand);
  border: 2.5px solid var(--text-on-brand, #fff);
  transform: rotate(-45deg);
  box-shadow: 0 2px 10px color-mix(in srgb, var(--brand) 35%, transparent);
}
</style>
