<template>
  <div class="wrap">
    <div class="sticky">
      <div class="header">
        <div class="weatherPill">
          <WeatherIcon :wmo-code="weatherWmo" class="weatherPillIcon" />
          <span class="weatherPillTemp">{{ weatherTemp }}</span>
          <span class="weatherPillDivider"></span>
          <span class="weatherPillCity">{{ weatherCity }}</span>
        </div>
        <BasketTopButton />
      </div>

      <div class="toolbar">
        <div class="search">
          <svg class="sIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16.2 16.2 21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input v-model="q" class="sInput" type="text" placeholder="Qidirish..." />
        </div>
        <button class="filter" type="button" @click="reload(true)" aria-label="Yangilash">
          <svg class="rIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M20 4v6h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="filter calcTrigger" type="button" @click="showDosage = true" aria-label="Doza kalkulyatori">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="rIcon" aria-hidden="true">
            <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"/>
          </svg>
        </button>
      </div>

      <!-- Daily AI tip -->
      <div v-if="tip && !tipDismissed" class="tip">
        <div class="tipTop">
          <svg class="tipIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path v-if="tip.icon === 'sun'" d="M12 3v1M12 20v1M4.22 4.22l.7.7M18.36 18.36l.7.7M3 12h1M20 12h1M4.22 19.78l.7-.7M18.36 5.64l.7-.7M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/>
            <path v-else-if="tip.icon === 'rain'" d="M7 15a4 4 0 0 1 .6-7.96A6 6 0 0 1 19 9.5 3.5 3.5 0 0 1 18.5 16H7ZM9 19l-1 2M13 19l-1 2M17 19l-1 2"/>
            <path v-else-if="tip.icon === 'wind'" d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2"/>
            <path v-else d="M12 3v1M12 20v1M4.22 4.22l.7.7M18.36 18.36l.7.7M3 12h1M20 12h1M4.22 19.78l.7-.7M18.36 5.64l.7-.7M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/>
          </svg>
          <p class="tipText">{{ tip.tip }}</p>
          <button class="tipClose" type="button" @click="tipDismissed = true" aria-label="Yopish">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="12" height="12"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <button class="tipMore" type="button" @click="askAiAboutTip">
          AI dan batafsil so'rash
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      <div class="chips" aria-label="Kategoriyalar">
        <button
          v-for="c in categoryChips"
          :key="c.id"
          class="chip"
          :class="{ active: selectedCategoryId === c.id }"
          type="button"
          @click="selectCategory(c.id)"
        >
          {{ c.title }}
        </button>
      </div>

      <div v-if="selectedCategoryId !== 'all'" class="chips subcats" aria-label="Subkategoriyalar">
        <button
          v-for="sc in subcategoryChips"
          :key="sc.id"
          class="chip"
          :class="{ active: selectedSubcategoryId === sc.id }"
          type="button"
          @click="selectSubcategory(sc.id)"
        >
          {{ sc.title }}
        </button>
      </div>
    </div>

    <div ref="listEl" class="list">
      <div v-if="isLoading" class="empty">
        <div class="emptyCard">
          <p class="emptyTitle">Yuklanmoqda...</p>
          <p class="emptySub">Mahsulotlar ro‘yxati olinmoqda.</p>
        </div>
      </div>

      <div v-else-if="filtered.length === 0" class="empty">
        <div class="emptyCard">
          <p class="emptyTitle">Hech narsa topilmadi</p>
          <p class="emptySub">Qidiruvni o‘zgartirib ko‘ring yoki boshqa kategoriyani tanlang.</p>
        </div>
      </div>

      <div v-else class="grid">
        <button
          v-for="p in filtered"
          :key="p.id"
          class="card"
          type="button"
          @click="openProduct(p.id)"
        >
          <div class="img" aria-hidden="true">
            <img
              v-if="p.image_thumbnail"
              class="thumb"
              :src="p.image_thumbnail"
              :alt="p.name"
              loading="lazy"
              decoding="async"
            />
            <span v-else class="imgText">{{ badgeFor(p) }}</span>
          </div>
          <div class="body">
            <p class="name">{{ p.name }}</p>
            <p class="desc">{{ previewFor(p) }}</p>
            <div class="row">
              <span class="price">{{ formatPrice(priceFor(p)) }}</span>
              <span v-if="p.product_skus?.length" class="tag">{{ p.product_skus.length }} SKU</span>
            </div>
          </div>
        </button>
      </div>

      <div v-if="!isLoading && filtered.length > 0" class="moreWrap">
        <div ref="moreSentinel" class="sentinel" aria-hidden="true"></div>

        <button
          v-if="hasMore"
          class="moreBtn"
          type="button"
          :disabled="isLoadingMore"
          @click="fetchMore"
        >
          <span v-if="!isLoadingMore">Yana yuklash</span>
          <span v-else>Yuklanmoqda...</span>
        </button>

        <p v-else class="moreEnd">Hammasi shu.</p>
      </div>
    </div>
  </div>

  <DosageCalculator v-model="showDosage" />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'
import { useUiStore } from '../stores/ui'
import { useAppLocationStore } from '../stores/appLocation'
import { useRoute, useRouter } from 'vue-router'
import type { Product, ProductCategory, ProductSubcategory } from '../api/products'
import { useProductsStore } from '../stores/products'
import { isGloballyHandled } from '../utils/errors'
import WeatherIcon from '../components/WeatherIcon.vue'
import BasketTopButton from '../components/BasketTopButton.vue'
import DosageCalculator from '../components/DosageCalculator.vue'
import { getDailyTip, type DailyTipResponse } from '../api/aiFeatures'
import { useChatStore } from '../stores/chat'

const ui = useUiStore()
const appLocation = useAppLocationStore()

const weatherWmo = computed(() => appLocation.weather?.wmoCode ?? -1)

const showDosage = ref(false)
const tip = ref<DailyTipResponse | null>(null)
const tipDismissed = ref(false)
const chatStore = useChatStore()

function askAiAboutTip() {
  if (!tip.value) return
  chatStore.setDraftMessage(`Bugungi maslahat: "${tip.value.tip}" — bu haqida batafsil aytib bering. Qanday qilish kerak, qaysi mahsulotlar kerak va qachon eng yaxshi vaqt?`)
  router.push('/chat')
}

const weatherTemp = computed(() => {
  const w = appLocation.weather
  if (!w) return appLocation.profileInitDone ? '—' : '...'
  return `${w.tempC}°`
})

const weatherCity = computed(() => appLocation.placeLabel || '...')
const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()

const q = ref('')
const categories = ref<ProductCategory[]>([])
const selectedCategoryId = ref<string>('all')
const subcategories = ref<ProductSubcategory[]>([])
const selectedSubcategoryId = ref<string>('all')
const idsFilter = ref<string[]>([])
const items = ref<Product[]>([])
const isLoading = ref(false)
const isLoadingMore = ref(false)
const currentPage = ref(1)
const hasMore = ref(true)
const moreSentinel = ref<HTMLElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null
let searchTimer: ReturnType<typeof setTimeout> | null = null

const categoryChips = computed(() => {
  return [{ id: 'all', title: 'Barchasi', slug: 'all' } as ProductCategory, ...categories.value]
})

const subcategoryChips = computed(() => {
  return [
    { id: 'all', title: 'Barchasi', slug: 'all', category: selectedCategoryId.value } as ProductSubcategory,
    ...subcategories.value,
  ]
})

const filtered = computed(() => {
  // Server-side filter/search bo‘ladi; client-side faqat fallback
  const query = q.value.trim().toLowerCase()
  if (!query) return items.value
  return items.value.filter((p) => p.name.toLowerCase().includes(query))
})

function selectCategory(id: string) {
  selectedCategoryId.value = id
}

function selectSubcategory(id: string) {
  selectedSubcategoryId.value = id
}

function formatPrice(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + " so‘m"
  } catch {
    return `${v} so‘m`
  }
}

function openProduct(id: string) {
  router.push(`/products/${id}`)
}

function priceFor(p: Product) {
  const sku = p.product_skus?.[0]
  return typeof sku?.price === 'number' ? sku.price : 0
}

function badgeFor(p: Product) {
  // Don't surface internal codes (spic/package_code) in UI.
  // Keep a tiny stable badge for quick scanning.
  return p.product_id ? `#${p.product_id}` : p.name
}

// Regex-stripping description HTML is cheap per call, but Vue re-runs the
// expression on every render (search input, category change, scroll triggering
// layout). Cache by product id so we pay the cost at most once per product,
// even as the filtered list re-renders.
const descPreviewCache = new WeakMap<Product, string>()

function previewFor(p: Product): string {
  const cached = descPreviewCache.get(p)
  if (cached !== undefined) return cached
  const computed = computePreview(p.description || '')
  descPreviewCache.set(p, computed)
  return computed
}

function computePreview(html: string): string {
  const text = htmlToText(html)
  if (!text) return '—'
  return text.length > 110 ? text.slice(0, 110).trimEnd() + '…' : text
}

function htmlToText(html: string) {
  try {
    if (!html) return ''
    // Cheap, safe preview: strip tags + decode a few entities
    const stripped = html
      .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim()
    return stripped
  } catch {
    return ''
  }
}

async function loadCategories() {
  const data = await productsStore.fetchCategories()
  categories.value = data
}

async function loadSubcategories() {
  if (selectedCategoryId.value === 'all') {
    subcategories.value = []
    selectedSubcategoryId.value = 'all'
    return
  }
  const list = await productsStore.fetchSubcategories(selectedCategoryId.value)
  subcategories.value = list
  selectedSubcategoryId.value = 'all'
}

async function reload(force: boolean = false) {
  try {
    isLoading.value = true
    const { queryKey, page } = await productsStore.fetchProductsPage(
      {
        categoryId: selectedCategoryId.value !== 'all' ? selectedCategoryId.value : undefined,
        subcategoryId: selectedSubcategoryId.value !== 'all' ? selectedSubcategoryId.value : undefined,
        ids: idsFilter.value.length ? idsFilter.value : undefined,
        name: q.value.trim() || undefined,
        product_skus: true,
        product_images: true,
        page: 1,
        page_size: 30,
      },
      { force }
    )
    items.value = productsStore.mergeProductsPages(queryKey)
    currentPage.value = 1
    hasMore.value = Boolean(page.next)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast('Mahsulotlarni yuklab bo‘lmadi.', 'error', 3200)
    }
  } finally {
    isLoading.value = false
  }
}

async function fetchMore() {
  if (isLoading.value || isLoadingMore.value) return
  if (!hasMore.value) return
  isLoadingMore.value = true
  try {
    const nextPage = currentPage.value + 1
    const { queryKey, page } = await productsStore.fetchProductsPage(
      {
        categoryId: selectedCategoryId.value !== 'all' ? selectedCategoryId.value : undefined,
        subcategoryId: selectedSubcategoryId.value !== 'all' ? selectedSubcategoryId.value : undefined,
        ids: idsFilter.value.length ? idsFilter.value : undefined,
        name: q.value.trim() || undefined,
        product_skus: true,
        product_images: true,
        page: nextPage,
        page_size: 30,
      },
      { force: false }
    )
    items.value = productsStore.mergeProductsPages(queryKey)
    currentPage.value = nextPage
    hasMore.value = Boolean(page.next)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast('Yana yuklab bo‘lmadi. Internetni tekshiring.', 'error', 3200)
    }
  } finally {
    isLoadingMore.value = false
  }
}

// Lock body scroll so the ONLY scrollable area on this page is `.list`.
// Without this, the app-shell's `padding-bottom: 92px` (reserved for
// BottomNav) pushes `.wrap` below the viewport and the whole page becomes
// scrollable, making the sticky header slide and leaving a big empty band
// above BottomNav.
const prevBodyOverflow = typeof document !== 'undefined' ? document.body.style.overflow : ''
const prevHtmlOverflow = typeof document !== 'undefined' ? document.documentElement.style.overflow : ''
if (typeof document !== 'undefined') {
  document.body.style.overflow = 'hidden'
  document.documentElement.style.overflow = 'hidden'
}
onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = prevBodyOverflow
  document.documentElement.style.overflow = prevHtmlOverflow
})

async function fetchTip() {
  try {
    const w = appLocation.weather
    tip.value = await getDailyTip({
      region: appLocation.placeLabel || undefined,
      temp_c: w?.tempC ?? undefined,
      weather_code: w?.wmoCode ?? undefined,
    })
  } catch {
    // silent — tip is optional
  }
}

onMounted(async () => {
  // If route has ?ids=<id1,id2>, show only those products (recommendations)
  const idsStr = typeof route.query.ids === 'string' ? route.query.ids : ''
  idsFilter.value = idsStr ? idsStr.split(',').map((s) => s.trim()).filter(Boolean) : []
  try {
    await loadCategories()
  } catch {
    // ignore
  }
  await loadSubcategories()
  await reload(false)
  fetchTip()

  // Auto fetchMore when sentinel enters viewport
  io = new IntersectionObserver(
    (entries) => {
      const e = entries[0]
      if (!e?.isIntersecting) return
      fetchMore()
    },
    {
      root: listEl.value,
      rootMargin: '200px 0px',
      threshold: 0.01,
    }
  )
  if (moreSentinel.value) io.observe(moreSentinel.value)
})

watch(
  () => route.query.ids,
  (v) => {
    const s = typeof v === 'string' ? v : ''
    idsFilter.value = s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []
    reload(false)
  }
)

watch(q, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    reload(false)
  }, 350)
})

watch(selectedCategoryId, () => {
  loadSubcategories().finally(() => {
    reload(false)
  })
})

watch(selectedSubcategoryId, () => {
  reload(false)
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
  if (io) {
    try {
      if (moreSentinel.value) io.unobserve(moreSentinel.value)
      io.disconnect()
    } catch {
      // ignore
    }
  }
  io = null
})
</script>

<style scoped>
.wrap {
  /* Anchor to the viewport so the app-shell's reserved `padding-bottom: 92px`
     (for BottomNav on `showNav` routes) cannot push our layout off-screen or
     create a second page-level scroll. `.list` is the only scrollable child.
     `position: fixed` bypasses the app-shell's safe-area padding, so we add
     the notch inset directly here — otherwise the weather card on iPhone X+
     slides under the status bar / Dynamic Island. */
  position: fixed;
  inset: 0;
  height: 100dvh;
  padding: calc(16px + var(--safe-top-padded, var(--safe-area-inset-top, 0px))) 16px 0 16px;
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  z-index: 1;
}

.sticky {
  /* Header stays pinned at the top of `.wrap` (no longer sliding with page
     scroll since page scroll is locked). Kept as a flex header so `.list`
     owns the remaining height. */
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 2px;
}

.weatherPill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 7px 12px;
  box-shadow: var(--shadow-sm);
}

.weatherPillIcon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.weatherPillTemp {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text);
}

.weatherPillDivider {
  width: 1px;
  height: 12px;
  background: var(--color-border);
}

.weatherPillCity {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted);
  max-width: 90px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toolbar {
  margin-top: 0;
  display: flex;
  gap: 10px;
  align-items: center;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid var(--color-border);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: var(--shadow-sm);
}

.sIcon {
  color: var(--color-muted);
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
}

.rIcon {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
}

.sInput {
  flex: 1;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--color-text);
}

.filter {
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 14px;
  padding: 10px 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: var(--shadow-sm);
  color: var(--color-text);
  font-weight: 800;
}

.filter:active {
  transform: translateY(1px);
}

.calcTrigger {
  color: var(--color-primary);
  border-color: var(--color-primary-50);
  background: var(--color-primary-50);
}

.tip {
  background: var(--color-primary-50);
  border: 1px solid rgba(47, 115, 80, 0.14);
  border-radius: 12px;
  padding: 10px 10px 8px 12px;
  margin-top: 2px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tipTop {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.tipIcon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--color-primary);
  margin-top: 1px;
}

.tipText {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--color-primary-600);
  font-weight: 500;
  flex: 1;
  min-width: 0;
}

.tipClose {
  border: none;
  background: none;
  padding: 2px;
  cursor: pointer;
  color: var(--color-muted);
  flex-shrink: 0;
  display: grid;
  place-items: center;
}

.tipMore {
  align-self: flex-start;
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 24px;
}

.chips {
  margin-top: 2px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chips.subcats {
  margin-top: 0;
}

.chip {
  /* keep chips readable if many subcats */
  max-width: 100%;
}

.chip {
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-muted);
  border-radius: 999px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.chip.active {
  border-color: transparent;
  background: var(--color-primary);
  color: #fff;
}

.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

.list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  /* Reserve space at the bottom so the final card isn't hidden behind the
     fixed BottomNav (64px + 10px offset + breathing room + safe-area). */
  padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
}

.list::-webkit-scrollbar {
  width: 10px;
}

.list::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.12);
  border-radius: 999px;
  border: 3px solid transparent;
  background-clip: content-box;
}

.card {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 12px;
  width: 100%;
  text-align: left;
  border: none;
  outline: none;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  padding: 12px;
  cursor: pointer;
}

.card:active {
  transform: translateY(1px);
}

.img {
  height: 88px;
  border-radius: 16px;
  background:
    radial-gradient(120px 80px at 20% 20%, rgba(47, 115, 80, 0.22), transparent 55%),
    radial-gradient(120px 80px at 80% 60%, rgba(47, 115, 80, 0.12), transparent 55%),
    #fff;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.imgText {
  font-size: 12px;
  font-weight: 900;
  color: var(--color-primary-600);
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(47, 115, 80, 0.10);
  border: 1px solid rgba(47, 115, 80, 0.18);
}

.body {
  min-width: 0;
}

.name {
  margin: 0;
  font-size: 14px;
  font-weight: 900;
  color: var(--color-text);
}

.desc {
  margin: 4px 0 0 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.35;
}

.row {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.price {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 500;
  color: var(--color-accent);
  letter-spacing: -0.2px;
}

.tag {
  font-size: 12px;
  font-weight: 900;
  color: var(--color-primary-600);
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(47, 115, 80, 0.09);
  border: 1px solid rgba(47, 115, 80, 0.18);
}

.empty {
  margin-top: 12px;
  display: grid;
  place-items: center;
}

.emptyCard {
  width: min(720px, 100%);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  padding: 14px;
}

.emptyTitle {
  margin: 0;
  font-size: 14px;
  font-weight: 900;
  color: var(--color-primary);
}

.emptySub {
  margin: 6px 0 0 0;
  font-size: 13px;
  color: var(--color-muted);
  line-height: 1.45;
}

@media (min-width: 520px) {
  .grid {
    grid-template-columns: 1fr 1fr;
  }
  .card {
    grid-template-columns: 1fr;
  }
  .img {
    height: 120px;
  }
}

.moreWrap {
  margin-top: 12px;
  padding-bottom: 6px;
  display: grid;
  place-items: center;
  gap: 10px;
}

.sentinel {
  width: 1px;
  height: 1px;
}

.moreBtn {
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 14px;
  padding: 12px 14px;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  font-weight: 900;
  color: var(--color-text);
}

.moreBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.moreEnd {
  margin: 0;
  font-size: 12px;
  color: var(--color-muted);
}
</style>

