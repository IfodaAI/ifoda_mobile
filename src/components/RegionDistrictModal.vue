<template>
  <Teleport to="body">
    <Transition name="rd-fade">
      <div
        v-if="modelValue"
        class="rd-scrim"
        :class="`rd-scrim--${platform}`"
        role="presentation"
        @click.self="close"
      ></div>
    </Transition>

    <Transition name="rd-sheet">
      <div
        v-if="modelValue"
        class="rd-sheet"
        :class="`rd-sheet--${platform}`"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rd-title"
        @click.stop
      >
        <div class="rd-handle" aria-hidden="true"></div>

        <header class="rd-header">
          <h2 id="rd-title" class="rd-title">Viloyat va tuman</h2>
          <p class="rd-hint">
            Hisobingizda hudud ko‘rsatilmagan. GPS bo‘yicha tanlangan qiymatlarni tekshiring va
            tasdiqlang.
          </p>
        </header>

        <div v-if="loadError" class="rd-err" role="alert">{{ loadError }}</div>

        <section class="rd-section">
          <span class="rd-label">VILOYAT</span>
          <button
            type="button"
            class="rd-field"
            :class="{ 'rd-field--placeholder': !regionId, 'rd-field--disabled': loadingRegions }"
            :disabled="loadingRegions"
            @click="openPicker('region')"
          >
            <span class="rd-field__value">
              {{ loadingRegions ? 'Yuklanmoqda...' : selectedRegionName || 'Tanlang' }}
            </span>
            <ChevronDown class="rd-field__icon" :size="18" :stroke-width="2" />
          </button>
        </section>

        <section class="rd-section">
          <span class="rd-label">TUMAN / SHAHAR</span>
          <button
            type="button"
            class="rd-field"
            :class="{
              'rd-field--placeholder': !districtId,
              'rd-field--disabled': !regionId || loadingDistricts,
            }"
            :disabled="!regionId || loadingDistricts"
            @click="openPicker('district')"
          >
            <span class="rd-field__value">
              {{
                loadingDistricts
                  ? 'Yuklanmoqda...'
                  : !regionId
                    ? 'Avval viloyatni tanlang'
                    : selectedDistrictName || 'Tanlang'
              }}
            </span>
            <ChevronDown class="rd-field__icon" :size="18" :stroke-width="2" />
          </button>
        </section>

        <button class="rd-submit" type="button" :disabled="saving || !canSubmit" @click="submit">
          <Loader2 v-if="saving" class="rd-submit__spin" :size="18" :stroke-width="2.4" />
          <span>{{ saving ? 'Saqlanmoqda...' : 'Tasdiqlash' }}</span>
        </button>
      </div>
    </Transition>

    <!-- Inner picker sheet -->
    <Transition name="rd-fade">
      <div
        v-if="pickerOpen"
        class="rd-scrim rd-scrim--picker"
        :class="`rd-scrim--${platform}`"
        @click.self="closePicker"
      ></div>
    </Transition>
    <Transition name="rd-sheet">
      <div
        v-if="pickerOpen"
        class="rd-sheet rd-sheet--picker"
        :class="`rd-sheet--${platform}`"
        role="dialog"
        aria-modal="true"
        @click.stop
      >
        <div class="rd-handle" aria-hidden="true"></div>
        <header class="rd-header rd-header--picker">
          <h3 class="rd-title rd-title--picker">
            {{ pickerMode === 'region' ? 'Viloyatni tanlang' : 'Tuman / shaharni tanlang' }}
          </h3>
        </header>
        <ul class="rd-list" role="listbox">
          <li
            v-for="opt in pickerOptions"
            :key="opt.id"
            class="rd-option"
            :class="{ 'rd-option--active': isOptionSelected(opt.id) }"
            role="option"
            :aria-selected="isOptionSelected(opt.id)"
            @click="selectOption(opt.id)"
          >
            <span class="rd-option__label">{{ opt.name }}</span>
            <Check
              v-if="isOptionSelected(opt.id)"
              class="rd-option__check"
              :size="20"
              :stroke-width="2.4"
            />
          </li>
          <li v-if="!pickerOptions.length" class="rd-option rd-option--empty">
            <span class="rd-option__label">Ro‘yxat bo‘sh</span>
          </li>
        </ul>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check, ChevronDown, Loader2 } from '@lucide/vue'
import type { DistrictDto, RegionDto } from '../api/types'
import {
  fetchDistricts,
  fetchRegions,
  fetchCheckUser,
  patchTelegramUserProfile,
} from '../api/telegramUsers'
import { useAppLocationStore } from '../stores/appLocation'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { humanizeApiError } from '../utils/errors'
import { guessDistrict, guessRegion } from '../utils/regionMatch'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [boolean]
}>()

const auth = useAuthStore()
const appLocation = useAppLocationStore()
const ui = useUiStore()

const platform = __IFODA_PLATFORM__

const regions = ref<RegionDto[]>([])
const districts = ref<DistrictDto[]>([])
const regionId = ref('')
const districtId = ref('')
const loadingRegions = ref(false)
const loadingDistricts = ref(false)
const saving = ref(false)
const loadError = ref('')

// Inner picker UI state (template-only — does not change submit flow)
const pickerOpen = ref(false)
const pickerMode = ref<'region' | 'district'>('region')

const canSubmit = computed(() => Boolean(regionId.value && districtId.value))

const selectedRegionName = computed(
  () => regions.value.find((r) => String(r.id) === String(regionId.value))?.name ?? '',
)
const selectedDistrictName = computed(
  () => districts.value.find((d) => String(d.id) === String(districtId.value))?.name ?? '',
)
const pickerOptions = computed<Array<{ id: string; name: string }>>(() =>
  pickerMode.value === 'region'
    ? regions.value.map((r) => ({ id: String(r.id), name: r.name }))
    : districts.value.map((d) => ({ id: String(d.id), name: d.name })),
)

function isOptionSelected(id: string) {
  return pickerMode.value === 'region'
    ? String(regionId.value) === String(id)
    : String(districtId.value) === String(id)
}

function openPicker(mode: 'region' | 'district') {
  if (mode === 'district' && !regionId.value) return
  pickerMode.value = mode
  pickerOpen.value = true
}
function closePicker() {
  pickerOpen.value = false
}
function selectOption(id: string) {
  if (pickerMode.value === 'region') {
    regionId.value = id
    closePicker()
    void onRegionChange()
  } else {
    districtId.value = id
    closePicker()
  }
}

function close() {
  if (saving.value) return
  emit('update:modelValue', false)
}

async function loadDistrictsAndGuess(rid: string, applyGuess: boolean) {
  loadingDistricts.value = true
  districts.value = []
  districtId.value = ''
  try {
    const list = await fetchDistricts(rid)
    districts.value = list
    if (applyGuess && appLocation.nominatim) {
      const g = guessDistrict(
        list,
        appLocation.nominatim.address,
        appLocation.nominatim.display_name,
      )
      if (g) districtId.value = g
    }
  } catch (e) {
    loadError.value = humanizeApiError(e) ?? 'Tumanlar yuklanmadi.'
  } finally {
    loadingDistricts.value = false
  }
}

async function onRegionChange() {
  loadError.value = ''
  const rid = regionId.value
  if (!rid) {
    districts.value = []
    districtId.value = ''
    return
  }
  await loadDistrictsAndGuess(rid, true)
}

async function openSetup() {
  loadError.value = ''
  loadingRegions.value = true
  regions.value = []
  regionId.value = ''
  districtId.value = ''
  try {
    const list = await fetchRegions()
    regions.value = list
    const nom = appLocation.nominatim
    if (nom && list.length) {
      const gr = guessRegion(list, nom.address, nom.display_name)
      if (gr) {
        regionId.value = gr
        await loadDistrictsAndGuess(gr, true)
        return
      }
    }
  } catch (e) {
    loadError.value = humanizeApiError(e) ?? 'Viloyatlar yuklanmadi.'
  } finally {
    loadingRegions.value = false
  }
}

watch(
  () => props.modelValue,
  (v) => {
    if (v) void openSetup()
    else pickerOpen.value = false
  },
)

async function submit() {
  const rowId = appLocation.telegramCheck?.id
  const tid = auth.user?.telegram_id
  if (!rowId || !regionId.value || !districtId.value) return
  saving.value = true
  loadError.value = ''
  try {
    const updated = await patchTelegramUserProfile(rowId, {
      region: regionId.value,
      district: districtId.value,
    })
    appLocation.setTelegramCheck(updated)
    if (tid != null) {
      const fresh = await fetchCheckUser(tid)
      appLocation.setTelegramCheck(fresh)
    }
    ui.toastOnce('region-saved', 'Hudud saqlandi.', 'info', 2400)
    emit('update:modelValue', false)
  } catch (e) {
    loadError.value = humanizeApiError(e) ?? 'Saqlashda xatolik.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* ---------- Scrim ---------- */
.rd-scrim {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 12000;
  -webkit-tap-highlight-color: transparent;
}
.rd-scrim--picker {
  z-index: 12010;
  background: rgba(0, 0, 0, 0.32);
}
.rd-scrim--ios {
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}

/* ---------- Sheet ---------- */
.rd-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 12001;
  display: flex;
  flex-direction: column;
  padding: 8px 20px calc(16px + var(--safe-bottom, 0px));
  font-family: var(--font-sans);
  color: var(--text);
  max-height: 88vh;
  overflow: hidden;
}
.rd-sheet--picker {
  z-index: 12011;
  max-height: 72vh;
  padding-bottom: calc(8px + var(--safe-bottom, 0px));
}

.rd-sheet--ios {
  background: var(--surface-elevated, var(--surface));
  border-top-left-radius: 22px;
  border-top-right-radius: 22px;
  backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(30px) saturate(180%));
  box-shadow:
    0 -10px 40px color-mix(in srgb, #000 18%, transparent),
    0 -2px 8px color-mix(in srgb, #000 8%, transparent);
}

.rd-sheet--android {
  background: var(--surface-container-high, var(--surface));
  border-top-left-radius: 28px;
  border-top-right-radius: 28px;
  /* M3 elevation level 3 */
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 30%, transparent),
    0 6px 12px color-mix(in srgb, #000 15%, transparent),
    0 -8px 24px color-mix(in srgb, #000 10%, transparent);
}

/* ---------- Handle ---------- */
.rd-handle {
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: var(--text-tertiary, var(--separator));
  opacity: 0.6;
  margin: 6px auto 14px;
  flex-shrink: 0;
}

/* ---------- Header ---------- */
.rd-header {
  margin-bottom: 16px;
}
.rd-header--picker {
  margin-bottom: 8px;
}
.rd-title {
  margin: 0 0 6px 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}
.rd-title--picker {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}
.rd-hint {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
}

/* ---------- Error ---------- */
.rd-err {
  margin-bottom: 14px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  color: var(--danger);
  font-size: 13px;
  line-height: 1.4;
}

/* ---------- Sections ---------- */
.rd-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}
.rd-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
}

/* ---------- Field (custom select trigger) ---------- */
.rd-field {
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px solid var(--separator);
  background: var(--surface-container-low, var(--surface));
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    border-color 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-field:active:not(:disabled) {
  background: color-mix(in srgb, var(--text) 6%, var(--surface-container-low, var(--surface)));
  border-color: color-mix(in srgb, var(--brand) 40%, var(--separator));
}
.rd-field--placeholder .rd-field__value {
  color: var(--text-tertiary, var(--text-secondary));
  font-weight: 400;
}
.rd-field--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.rd-field__value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rd-field__icon {
  flex-shrink: 0;
  color: var(--text-secondary);
}

/* ---------- Submit ---------- */
.rd-submit {
  width: 100%;
  margin-top: 8px;
  height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  border-radius: 14px;
  border: none;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 160ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-submit:active:not(:disabled) {
  background: var(--brand-hover, var(--brand));
  transform: scale(0.985);
}
.rd-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.rd-submit__spin {
  animation: rd-spin 900ms linear infinite;
}
@keyframes rd-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Picker list ---------- */
.rd-list {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  flex: 1;
  min-height: 0;
}
.rd-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
  padding: 12px 4px;
  border-bottom: 0.5px solid var(--separator);
  font-size: 16px;
  color: var(--text);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-option:last-child {
  border-bottom: none;
}
.rd-option:active {
  background: color-mix(in srgb, var(--text) 8%, transparent);
}
.rd-option--active {
  color: var(--brand);
  font-weight: 600;
}
.rd-option--empty {
  color: var(--text-tertiary, var(--text-secondary));
  justify-content: center;
  cursor: default;
}
.rd-option__label {
  flex: 1;
  min-width: 0;
}
.rd-option__check {
  flex-shrink: 0;
  color: var(--brand);
}

/* ---------- Android-specific motion ---------- */
.rd-sheet--android.rd-sheet {
  /* nothing extra — uses transition below */
}

/* ---------- Transitions ---------- */
/* Scrim fade */
.rd-fade-enter-active,
.rd-fade-leave-active {
  transition: opacity 240ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-fade-enter-from,
.rd-fade-leave-to {
  opacity: 0;
}

/* Sheet slide-up */
.rd-sheet-enter-active {
  transition: transform 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-sheet-leave-active {
  transition: transform 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.rd-sheet--android.rd-sheet-enter-active {
  transition: transform 320ms
    var(--ease-emphasized-decel, var(--ease-emphasized, cubic-bezier(0.05, 0.7, 0.1, 1)));
}
.rd-sheet--android.rd-sheet-leave-active {
  transition: transform 240ms
    var(--ease-emphasized-accel, var(--ease-emphasized, cubic-bezier(0.3, 0, 0.8, 0.15)));
}
.rd-sheet-enter-from,
.rd-sheet-leave-to {
  transform: translateY(100%);
}
</style>
