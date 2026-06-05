<template>
  <!--
    ⚠️  ESKI DIZAYN VAQTINCHA BERKITILGAN.
    Yangi dizayn 0 dan qurib chiqiladi (HANDOVER §8).
    Script & logic saqlanadi — faqat template <template v-if="false"> ichida.
  -->
  <div class="ps-new">
    <header class="ps-head" :class="{ 'ps-head--searching': searchOpen }">
      <button
        type="button"
        class="ps-head__weather"
        :aria-label="`${weatherCity}, ${weatherTemp}`"
        :aria-expanded="!searchOpen"
      >
        <WeatherIcon :wmo-code="weatherWmo" class="ps-head__weather-icon" />
        <span class="ps-head__weather-extra">
          <span class="ps-head__temp">{{ weatherTemp }}</span>
          <span class="ps-head__sep"></span>
          <span class="ps-head__city">{{ weatherCity }}</span>
        </span>
      </button>

      <div
        class="ps-head__search"
        :class="{ 'ps-head__search--open': searchOpen }"
        role="search"
        @click="!searchOpen && openSearch()"
      >
        <Search :size="20" :stroke-width="2" class="ps-head__search-icon" aria-hidden="true" />
        <input
          ref="searchInputRef"
          v-model="q"
          class="ps-head__search-input"
          type="text"
          :placeholder="t('products.search.placeholder')"
          :tabindex="searchOpen ? 0 : -1"
          :aria-hidden="!searchOpen"
          @keyup.escape="closeSearch"
        />
        <button
          type="button"
          class="ps-head__search-close"
          :aria-label="t('products.common.close')"
          :tabindex="searchOpen ? 0 : -1"
          :aria-hidden="!searchOpen"
          @click.stop="closeSearch"
        >
          <X :size="18" :stroke-width="2.2" />
        </button>
      </div>

      <button
        type="button"
        class="ps-head__icon-btn ps-head__filter"
        :aria-label="t('products.filter.label')"
        :tabindex="searchOpen ? -1 : 0"
        :aria-hidden="searchOpen"
        @click="showFilterSheet = true"
      >
        <SlidersHorizontal :size="20" :stroke-width="2" />
      </button>
    </header>

    <!-- ===== Daily AI Tip ===== -->
    <Transition name="ps-tip">
      <article
        v-if="tip && !tipDismissed"
        class="ps-tip"
        role="region"
        :aria-label="t('products.aiTip.regionLabel')"
      >
        <div class="ps-tip__head">
          <div class="ps-tip__icon" aria-hidden="true">
            <component :is="tipIconComponent" :size="22" :stroke-width="1.8" />
          </div>

          <div class="ps-tip__body">
            <div class="ps-tip__meta">
              <Sparkles :size="12" :stroke-width="2.4" />
              <span>{{ t('products.aiTip.heading') }}</span>
            </div>
            <p class="ps-tip__text">{{ tip.tip }}</p>
          </div>

          <button
            type="button"
            class="ps-tip__close"
            :aria-label="t('products.common.close')"
            @click="tipDismissed = true"
          >
            <X :size="16" :stroke-width="2.2" />
          </button>
        </div>

        <button type="button" class="ps-tip__more" @click="askAiAboutTip">
          <span>{{ t('products.aiTip.askMore') }}</span>
          <ChevronRight :size="14" :stroke-width="2.2" />
        </button>
      </article>
    </Transition>

    <!-- ===== Product grid ===== -->
    <section class="ps-grid-wrap">
      <!-- Skeleton loading -->
      <div v-if="isLoading && filtered.length === 0" class="ps-grid">
        <div v-for="n in 6" :key="`sk-${n}`" class="ps-card ps-card--skeleton" aria-hidden="true">
          <div class="ps-card__media ps-skel"></div>
          <div class="ps-card__body">
            <div class="ps-skel ps-skel--line"></div>
            <div class="ps-skel ps-skel--line ps-skel--line-short"></div>
            <div class="ps-skel ps-skel--price"></div>
          </div>
        </div>
      </div>

      <!-- Empty -->
      <div v-else-if="filtered.length === 0" class="ps-empty">
        <p class="ps-empty__title">{{ t('products.empty.title') }}</p>
        <p class="ps-empty__sub">{{ t('products.empty.message') }}</p>
      </div>

      <!-- Real cards + load-more skeleton qator -->
      <div v-else class="ps-grid">
        <button
          v-for="(p, idx) in filtered"
          :key="p.id"
          type="button"
          class="ps-card"
          @click="openProduct(p.id)"
        >
          <div class="ps-card__media">
            <template v-if="p.image_thumbnail">
              <!-- Shimmer overlay rasm yuklanmaguncha turadi -->
              <div
                v-if="!isImgLoaded(p.id)"
                class="ps-card__img-skel ps-skel"
                aria-hidden="true"
              ></div>
              <img
                :src="p.image_thumbnail"
                :alt="p.name"
                class="ps-card__img"
                :class="{ 'ps-card__img--loaded': isImgLoaded(p.id) }"
                :loading="idx < 6 ? 'eager' : 'lazy'"
                :fetchpriority="idx < 6 ? 'high' : 'auto'"
                decoding="async"
                @load="onImgLoad(p.id)"
                @error="onImgLoad(p.id)"
              />
            </template>
            <span v-else class="ps-card__placeholder">{{ badgeFor(p) }}</span>
            <span v-if="isInBasket(p.id)" class="ps-card__basket" :aria-label="t('products.card.inBasketLabel')">
              <ShoppingCart :size="12" :stroke-width="2.4" />
              <span>{{ t('products.card.inBasket') }}</span>
            </span>
          </div>

          <div class="ps-card__body">
            <p class="ps-card__name">{{ p.name }}</p>
            <p class="ps-card__price">{{ formatPrice(priceFor(p)) }}</p>
          </div>
        </button>

        <!-- Infinite-scroll skeleton qatori (loadingMore paytida grid ichida) -->
        <template v-if="isLoadingMore">
          <div
            v-for="n in 4"
            :key="`more-sk-${n}`"
            class="ps-card ps-card--skeleton"
            aria-hidden="true"
          >
            <div class="ps-card__media ps-skel"></div>
            <div class="ps-card__body">
              <div class="ps-skel ps-skel--line"></div>
              <div class="ps-skel ps-skel--line ps-skel--line-short"></div>
              <div class="ps-skel ps-skel--price"></div>
            </div>
          </div>
        </template>
      </div>

      <!-- IntersectionObserver sentinel — hasMore bo'lsa avto-fetch trigger -->
      <div
        v-if="hasMore && filtered.length > 0"
        ref="moreSentinel"
        class="ps-more__sentinel"
        aria-hidden="true"
      ></div>

      <!-- End marker -->
      <p v-else-if="filtered.length > 0 && !isLoading" class="ps-more__end">{{ t('products.endMarker') }}</p>
    </section>

    <!-- Scroll-to-top FAB -->
    <Transition name="ps-top">
      <button
        v-show="showScrollTop"
        type="button"
        class="ps-top"
        :aria-label="t('products.scrollTop')"
        @click="scrollToTop"
      >
        <ArrowUp :size="20" :stroke-width="2.2" />
      </button>
    </Transition>
  </div>

  <Sheet v-model="showFilterSheet" :title="t('products.filter.title')" :subtitle="filterSubtitle">
    <div class="ps-filter">
      <!-- Kategoriya -->
      <section class="ps-filter__section">
        <h3 class="ps-filter__heading">{{ t('products.filter.category') }}</h3>
        <div class="ps-filter__chips">
          <button
            v-for="c in categoryChips"
            :key="c.id"
            type="button"
            class="ps-filter__pill"
            :class="{ 'ps-filter__pill--active': draftCategoryId === c.id }"
            @click="onPickDraftCategory(c.id)"
          >
            {{ c.title }}
          </button>
        </div>
      </section>

      <!-- Subkategoriya — kategoriya tanlangan bo'lsa -->
      <section v-if="draftCategoryId !== 'all'" class="ps-filter__section">
        <h3 class="ps-filter__heading">{{ t('products.filter.subcategory') }}</h3>

        <div v-if="isLoadingDraftSubs" class="ps-filter__loading">{{ t('products.common.loading') }}</div>

        <div v-else-if="draftSubcategoryChips.length > 1" class="ps-filter__chips">
          <button
            v-for="sc in draftSubcategoryChips"
            :key="sc.id"
            type="button"
            class="ps-filter__pill"
            :class="{ 'ps-filter__pill--active': draftSubcategoryId === sc.id }"
            @click="onPickDraftSubcategory(sc.id)"
          >
            {{ sc.title }}
          </button>
        </div>

        <p v-else class="ps-filter__hint">{{ t('products.filter.noSubcategories') }}</p>
      </section>
    </div>

    <!-- Footer: Clear + Apply -->
    <template #footer>
      <div class="ps-filter__footer">
        <button
          type="button"
          class="ps-filter__btn ps-filter__btn--ghost"
          :disabled="filterCount === 0 && draftCategoryId === 'all' && draftSubcategoryId === 'all'"
          @click="onClearFilter"
        >
          {{ t('products.filter.clear') }}
        </button>
        <button type="button" class="ps-filter__btn ps-filter__btn--primary" @click="onApplyFilter">
          {{ t('products.filter.apply') }}
        </button>
      </div>
    </template>
  </Sheet>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '../stores/ui'
import { useAppLocationStore } from '../stores/appLocation'
import { useRoute, useRouter } from 'vue-router'
import type { Product, ProductCategory, ProductSubcategory } from '../api/products'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import { isGloballyHandled } from '../utils/errors'
import WeatherIcon from '../components/WeatherIcon.vue'
import BasketTopButton from '../components/BasketTopButton.vue'
import DosageCalculator from '../components/DosageCalculator.vue'
import {
  Search,
  X,
  SlidersHorizontal,
  Check,
  Sun,
  CloudRain,
  Wind,
  Sparkles,
  ChevronRight,
  ArrowUp,
  ShoppingCart,
} from '@lucide/vue'
import type { Component } from 'vue'
import { Sheet } from '../components/ui/Sheet'
import { getDailyTip, type DailyTipResponse } from '../api/aiFeatures'
import { useChatStore } from '../stores/chat'

const { t } = useI18n()
const ui = useUiStore()
const appLocation = useAppLocationStore()

const weatherWmo = computed(() => appLocation.weather?.wmoCode ?? -1)

const showDosage = ref(false)
const searchOpen = ref(false)
const showFilterSheet = ref(false)
const searchInputRef = ref<HTMLInputElement | null>(null)

async function openSearch() {
  searchOpen.value = true
  await nextTick()
  searchInputRef.value?.focus()
}

function closeSearch() {
  searchOpen.value = false
  // Search'ni yopganda query ham tozalanadi
  // (filter natijasi qayta to'liq ro'yxatga qaytadi)
  q.value = ''
}

// ===== Scroll-to-top FAB =====
const showScrollTop = ref(false)

function onWindowScroll() {
  showScrollTop.value = window.scrollY > 320
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', onWindowScroll, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onWindowScroll)
})

// ===== Per-image loaded state (blur-up fade-in) =====
const loadedImages = ref<Set<string>>(new Set())
function isImgLoaded(id: string) {
  return loadedImages.value.has(id)
}
function onImgLoad(id: string) {
  loadedImages.value.add(id)
  // Reactivity trigger
  loadedImages.value = new Set(loadedImages.value)
}

// ===== AI Tip icon mapping =====
const tipIconComponent = computed<Component>(() => {
  switch (tip.value?.icon) {
    case 'rain':
      return CloudRain
    case 'wind':
      return Wind
    case 'sun':
    default:
      return Sun
  }
})

// ===== Filter Sheet — draft state pattern (ifoda-market kabi) =====
const draftCategoryId = ref<string>('all')
const draftSubcategoryId = ref<string>('all')
const draftSubcategories = ref<ProductSubcategory[]>([])
const isLoadingDraftSubs = ref(false)

const draftSubcategoryChips = computed(() => [
  {
    id: 'all',
    title: t('products.common.all'),
    slug: 'all',
    category: draftCategoryId.value,
  } as ProductSubcategory,
  ...draftSubcategories.value,
])

const filterCount = computed(() => {
  let n = 0
  if (selectedCategoryId.value !== 'all') n++
  if (selectedSubcategoryId.value !== 'all') n++
  return n
})

const filterSubtitle = computed(() =>
  filterCount.value === 0
    ? t('products.filter.subtitleNone')
    : t('products.filter.subtitleApplied', { count: filterCount.value }),
)

async function loadDraftSubcategories(catId: string) {
  if (catId === 'all') {
    draftSubcategories.value = []
    return
  }
  try {
    isLoadingDraftSubs.value = true
    const list = await productsStore.fetchSubcategories(catId)
    draftSubcategories.value = list
  } finally {
    isLoadingDraftSubs.value = false
  }
}

function onPickDraftCategory(id: string) {
  if (draftCategoryId.value === id) return
  draftCategoryId.value = id
  draftSubcategoryId.value = 'all'
  loadDraftSubcategories(id)
}

function onPickDraftSubcategory(id: string) {
  draftSubcategoryId.value = id
}

function onClearFilter() {
  draftCategoryId.value = 'all'
  draftSubcategoryId.value = 'all'
  draftSubcategories.value = []
}

function onApplyFilter() {
  selectedCategoryId.value = draftCategoryId.value
  selectedSubcategoryId.value = draftSubcategoryId.value
  showFilterSheet.value = false
}

// Sheet ochilganda current state'ni draft'ga ko'chiramiz
watch(showFilterSheet, async (open) => {
  if (!open) return
  draftCategoryId.value = selectedCategoryId.value
  draftSubcategoryId.value = selectedSubcategoryId.value
  // Kategoriyalarni hali yuklamagan bo'lsak — yuklash
  if (categories.value.length === 0) {
    await loadCategories()
  }
  // Draft subcategories — current kategoriya bo'yicha
  await loadDraftSubcategories(draftCategoryId.value)
})
const tip = ref<DailyTipResponse | null>(null)
const tipDismissed = ref(false)
const chatStore = useChatStore()

function askAiAboutTip() {
  if (!tip.value) return
  chatStore.setAutoSend(
    t('products.aiTip.chatPrompt', { tip: tip.value.tip }),
  )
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
const cartStore = useCartStore()

// O(1) lookup uchun productId Set
const basketProductIds = computed(() => {
  const set = new Set<string>()
  for (const it of cartStore.items) set.add(it.productId)
  return set
})
function isInBasket(productId: string) {
  return basketProductIds.value.has(productId)
}

const q = ref('')
const categories = ref<ProductCategory[]>([])
const selectedCategoryId = ref<string>('all')
const subcategories = ref<ProductSubcategory[]>([])
const selectedSubcategoryId = ref<string>('all')
const idsFilter = ref<string[]>([])
const items = ref<Product[]>([])
// Boshida true — mount darhol reload chaqiradi, empty flash bo'lmasligi uchun
const isLoading = ref(true)
const isLoadingMore = ref(false)
const currentPage = ref(1)
const hasMore = ref(true)
const moreSentinel = ref<HTMLElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null
let searchTimer: ReturnType<typeof setTimeout> | null = null

const categoryChips = computed(() => {
  return [{ id: 'all', title: t('products.common.all'), slug: 'all' } as ProductCategory, ...categories.value]
})

const subcategoryChips = computed(() => {
  return [
    {
      id: 'all',
      title: t('products.common.all'),
      slug: 'all',
      category: selectedCategoryId.value,
    } as ProductSubcategory,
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
  const unit = t('products.price.unit')
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + ' ' + unit
  } catch {
    return `${v} ${unit}`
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
        subcategoryId:
          selectedSubcategoryId.value !== 'all' ? selectedSubcategoryId.value : undefined,
        ids: idsFilter.value.length ? idsFilter.value : undefined,
        name: q.value.trim() || undefined,
        product_skus: true,
        product_images: true,
        page: 1,
        page_size: 30,
      },
      { force },
    )
    items.value = productsStore.mergeProductsPages(queryKey)
    currentPage.value = 1
    hasMore.value = Boolean(page.next)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(t('products.error.loadFailed'), 'error', 3200)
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
        subcategoryId:
          selectedSubcategoryId.value !== 'all' ? selectedSubcategoryId.value : undefined,
        ids: idsFilter.value.length ? idsFilter.value : undefined,
        name: q.value.trim() || undefined,
        product_skus: true,
        product_images: true,
        page: nextPage,
        page_size: 30,
      },
      { force: false },
    )
    items.value = productsStore.mergeProductsPages(queryKey)
    currentPage.value = nextPage
    hasMore.value = Boolean(page.next)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(t('products.error.loadMoreFailed'), 'error', 3200)
    }
  } finally {
    isLoadingMore.value = false
  }
}

// Yangi layout body scroll ishlatadi — eski `.list` scroll lock'i olib tashlandi.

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
  idsFilter.value = idsStr
    ? idsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : []
  try {
    await loadCategories()
  } catch {
    // ignore
  }
  await loadSubcategories()
  await reload(false)
  fetchTip()

  // Auto fetchMore when sentinel enters viewport
  // Yangi layout body scroll ishlatadi → root: null (window)
  io = new IntersectionObserver(
    (entries) => {
      const e = entries[0]
      if (!e?.isIntersecting) return
      fetchMore()
    },
    {
      root: null,
      rootMargin: '400px 0px',
      threshold: 0.01,
    },
  )
  if (moreSentinel.value) io.observe(moreSentinel.value)
})

// Sentinel ref toggle (v-if hasMore) bo'lganda observer'ni re-attach
watch(moreSentinel, (newEl, oldEl) => {
  if (!io) return
  if (oldEl) io.unobserve(oldEl)
  if (newEl) io.observe(newEl)
})

watch(
  () => route.query.ids,
  (v) => {
    const s = typeof v === 'string' ? v : ''
    idsFilter.value = s
      ? s
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : []
    reload(false)
  },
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
/* ===== Yangi ProductsView — bosqichma-bosqich quriladi ===== */
.ps-new {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ===== Header =====
 * Layout = CSS Grid bilan smooth column'lar:
 *   default:   1fr 40px 40px        (weather | search-icon | filter)
 *   searching: 40px 1fr 0px          (weather-icon-only | search-expanded | filter-hidden)
 * grid-template-columns animatable — barcha modern WebView qo'llaydi.
 */
.ps-head {
  --ps-anim-dur: 420ms;
  --ps-anim-ease: cubic-bezier(0.32, 0.72, 0, 1); /* Apple spring-like */
  position: sticky;
  top: 0;
  z-index: 40;
  display: grid;
  grid-template-columns: 1fr 40px 40px;
  align-items: center;
  gap: 8px;
  padding: calc(var(--safe-top, 0px) + 10px) 14px 12px;
  background: var(--surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border-bottom: 1px solid var(--separator);
  transition: grid-template-columns var(--ps-anim-dur) var(--ps-anim-ease);
}

.ps-head--searching {
  grid-template-columns: 40px 1fr 0px;
}

/* Weather chip */
.ps-head__weather {
  min-width: 0;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 0 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  border-radius: var(--radius-pill, 999px);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  overflow: hidden;
  transition:
    padding var(--ps-anim-dur) var(--ps-anim-ease),
    gap var(--ps-anim-dur) var(--ps-anim-ease),
    background-color 180ms var(--ps-anim-ease);
}
.ps-head--searching .ps-head__weather {
  padding: 0;
  gap: 0;
  justify-content: center;
}
.ps-head__weather:active {
  background: var(--surface-container, var(--bg-elevated));
}

.ps-head__weather-icon {
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  color: var(--brand);
}

.ps-head__weather-extra {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  overflow: hidden;
  min-width: 0;
  opacity: 1;
  max-width: 240px;
  transition:
    opacity calc(var(--ps-anim-dur) - 80ms) var(--ps-anim-ease),
    max-width var(--ps-anim-dur) var(--ps-anim-ease);
}
.ps-head--searching .ps-head__weather-extra {
  opacity: 0;
  max-width: 0;
  pointer-events: none;
}

.ps-head__temp {
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);
}

.ps-head__sep {
  width: 1px;
  height: 14px;
  background: var(--separator);
  flex: 0 0 1px;
}

.ps-head__city {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

/* ===== Search ===== */
.ps-head__search {
  position: relative;
  min-width: 0;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 0;
  padding: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  border-radius: var(--radius-pill, 999px);
  color: var(--text);
  cursor: pointer;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  transition:
    padding var(--ps-anim-dur) var(--ps-anim-ease),
    gap var(--ps-anim-dur) var(--ps-anim-ease),
    background-color 180ms var(--ps-anim-ease);
}
.ps-head__search--open {
  padding: 0 6px 0 12px;
  gap: 8px;
  cursor: text;
}
.ps-head__search:not(.ps-head__search--open) {
  justify-content: center;
}
.ps-head__search:active:not(.ps-head__search--open) {
  background: var(--surface-container, var(--bg-elevated));
}

.ps-head__search-icon {
  color: var(--text-tertiary);
  flex: 0 0 20px;
  transition: color 180ms var(--ps-anim-ease);
}
.ps-head__search--open .ps-head__search-icon {
  color: var(--brand);
}

.ps-head__search-input {
  flex: 0 1 0;
  min-width: 0;
  width: 0;
  background: transparent;
  border: none;
  outline: none;
  font: inherit;
  font-size: 14px;
  color: var(--text);
  padding: 6px 0;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity calc(var(--ps-anim-dur) - 100ms) var(--ps-anim-ease),
    width var(--ps-anim-dur) var(--ps-anim-ease),
    flex-grow var(--ps-anim-dur) var(--ps-anim-ease);
}
.ps-head__search--open .ps-head__search-input {
  flex: 1 1 auto;
  width: auto;
  opacity: 1;
  pointer-events: auto;
  transition-delay: 120ms;
}
.ps-head__search-input::placeholder {
  color: var(--text-tertiary);
}

.ps-head__search-close {
  flex: 0 0 0;
  width: 0;
  height: 28px;
  display: grid;
  place-items: center;
  background: var(--surface-container, transparent);
  border: none;
  border-radius: 50%;
  color: var(--text-tertiary);
  cursor: pointer;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  opacity: 0;
  transform: scale(0.6);
  pointer-events: none;
  transition:
    opacity 200ms var(--ps-anim-ease),
    transform 240ms var(--ps-anim-ease),
    flex-basis var(--ps-anim-dur) var(--ps-anim-ease),
    width var(--ps-anim-dur) var(--ps-anim-ease);
}
.ps-head__search--open .ps-head__search-close {
  flex: 0 0 28px;
  width: 28px;
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
  transition-delay: 140ms;
}

/* ===== Filter icon button ===== */
.ps-head__icon-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  border-radius: 50%;
  color: var(--text);
  cursor: pointer;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 120ms ease,
    opacity var(--ps-anim-dur) var(--ps-anim-ease),
    background-color 180ms var(--ps-anim-ease);
}
.ps-head__icon-btn:active {
  transform: scale(0.94);
  background: var(--surface-container, var(--bg-elevated));
}

.ps-head__filter {
  opacity: 1;
}
.ps-head--searching .ps-head__filter {
  opacity: 0;
  pointer-events: none;
  border-color: transparent;
}

@media (prefers-reduced-motion: reduce) {
  .ps-head,
  .ps-head__weather,
  .ps-head__weather-extra,
  .ps-head__search,
  .ps-head__search-input,
  .ps-head__search-close,
  .ps-head__icon-btn {
    transition: none !important;
  }
}

/* ===== Daily AI Tip card (compact) ===== */
.ps-tip {
  margin: 10px 16px 2px;
  padding: 10px 10px 10px 12px;
  background: var(--brand-tint);
  border: 1px solid var(--separator);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ps-tip__head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ps-tip__icon {
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  color: var(--brand);
}

.ps-tip__body {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ps-tip__meta {
  display: none; /* compact rejimda yashirin */
}

.ps-tip__text {
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.35;
  color: var(--text);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ps-tip__close {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-tertiary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 180ms var(--ease-apple, ease),
    transform 120ms ease;
}
.ps-tip__close:active {
  transform: scale(0.92);
}

.ps-tip__more {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 0 0 38px; /* icon (28) + gap (10) */
  background: transparent;
  border: none;
  color: var(--brand);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ps-tip__more:active {
  opacity: 0.65;
}

/* Tip enter/leave */
.ps-tip-enter-active,
.ps-tip-leave-active {
  transition:
    opacity 280ms var(--ease-apple, ease),
    transform 360ms var(--ease-apple, ease),
    max-height 360ms var(--ease-apple, ease),
    margin 360ms var(--ease-apple, ease);
  overflow: hidden;
  max-height: 280px;
}
.ps-tip-enter-from,
.ps-tip-leave-to {
  opacity: 0;
  transform: translateY(-8px);
  max-height: 0;
  margin-top: 0;
  margin-bottom: 0;
}

/* ===== Product grid ===== */
.ps-grid-wrap {
  padding: 12px 14px 24px;
}

.ps-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.ps-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  font: inherit;
  color: inherit;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 140ms var(--ease-apple, ease),
    border-color 180ms var(--ease-apple, ease),
    box-shadow 180ms var(--ease-apple, ease);
}
.ps-card:active {
  transform: scale(0.98);
  border-color: var(--brand);
}

.ps-card__media {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--brand-tint);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.ps-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0;
  transform: scale(1.04);
  transition:
    opacity 260ms var(--ease-apple, ease),
    transform 380ms var(--ease-apple, ease);
}
.ps-card__img--loaded {
  opacity: 1;
  transform: scale(1);
}

.ps-card__img-skel {
  position: absolute;
  inset: 0;
  border-radius: 0;
  z-index: 1;
}

.ps-card__placeholder {
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  color: var(--brand);
  padding: 0 12px;
  text-align: center;
  word-break: break-word;
}

.ps-card__basket {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px 4px 7px;
  background: var(--brand);
  color: var(--text-on-brand);
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2px;
  border-radius: 999px;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.2) inset,
    0 4px 12px -2px var(--brand-tint-strong, rgba(34, 197, 94, 0.45));
}

.ps-card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px 12px;
}

.ps-card__name {
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--text);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(13px * 1.35 * 2);
}

.ps-card__price {
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);
  margin: 0;
}

/* Scroll-to-top FAB */
.ps-top {
  position: fixed;
  right: 16px;
  /* BottomNav balandligi (≈ 72-80px) + safe-bottom + nafas */
  bottom: calc(96px + var(--safe-bottom, 0px));
  z-index: 60;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: linear-gradient(
    180deg,
    var(--brand-soft) 0%,
    var(--brand) 55%,
    var(--brand-hover) 100%
  );
  color: var(--text-on-brand);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.2) inset,
    0 10px 28px -6px var(--brand-tint-strong, rgba(34, 197, 94, 0.45)),
    0 4px 12px rgba(0, 0, 0, 0.18);
  transition:
    transform 140ms var(--ease-apple, ease),
    filter 180ms var(--ease-apple, ease);
}
.ps-top:active {
  transform: scale(0.92);
  filter: brightness(0.94);
}

.ps-top-enter-active,
.ps-top-leave-active {
  transition:
    opacity 220ms var(--ease-apple, ease),
    transform 280ms var(--ease-apple, ease);
}
.ps-top-enter-from,
.ps-top-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.85);
}

@media (prefers-reduced-motion: reduce) {
  .ps-top,
  .ps-top-enter-active,
  .ps-top-leave-active {
    transition: none;
  }
}

/* Infinite scroll sentinel + end marker */
.ps-more__sentinel {
  height: 1px;
  width: 100%;
  pointer-events: none;
}

.ps-more__end {
  padding: 24px 16px 8px;
  text-align: center;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.4px;
  color: var(--text-tertiary);
  margin: 0;
}

/* Skeleton */
.ps-card--skeleton {
  pointer-events: none;
  cursor: default;
}
.ps-card--skeleton:active {
  transform: none;
  border-color: var(--separator);
}
.ps-skel {
  position: relative;
  background: var(--surface-container, color-mix(in srgb, var(--text) 6%, var(--bg-elevated)));
  border-radius: 6px;
  overflow: hidden;
}
.ps-skel::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--text) 8%, transparent) 50%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: ps-shimmer 1.4s ease-in-out infinite;
}
.ps-skel--line {
  height: 11px;
  width: 100%;
  margin-top: 2px;
}
.ps-skel--line-short {
  width: 60%;
}
.ps-skel--price {
  height: 14px;
  width: 40%;
  margin-top: 6px;
  border-radius: 4px;
}
.ps-card--skeleton .ps-card__media {
  background: transparent;
  border-radius: 0;
}

@keyframes ps-shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ps-skel {
    animation: none;
  }
}

/* Empty */
.ps-empty {
  padding: 48px 16px;
  text-align: center;
}
.ps-empty__title {
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  margin: 0 0 4px;
}
.ps-empty__sub {
  font-size: 13px;
  color: var(--text-tertiary);
  margin: 0;
}

/* Wide screens — 3 ustun (tablet/desktop preview) */
@media (min-width: 600px) {
  .ps-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* ===== Filter Sheet ===== */
.ps-filter {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 4px 0 8px;
}

.ps-filter__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ps-filter__heading {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--text-tertiary);
  margin: 0;
}

.ps-filter__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ps-filter__pill {
  padding: 10px 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  border-radius: var(--radius-pill, 999px);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 180ms var(--ease-apple, ease),
    border-color 180ms var(--ease-apple, ease),
    color 180ms var(--ease-apple, ease),
    transform 120ms ease;
}
.ps-filter__pill:active {
  transform: scale(0.96);
}
.ps-filter__pill--active {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--text-on-brand);
  font-weight: 600;
}

.ps-filter__hint,
.ps-filter__loading {
  font-size: 13px;
  color: var(--text-tertiary);
  padding: 4px 0;
}

/* Footer — Clear + Apply */
.ps-filter__footer {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.ps-filter__btn {
  flex: 1;
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 180ms var(--ease-apple, ease),
    color 180ms var(--ease-apple, ease),
    opacity 180ms ease,
    transform 120ms ease;
}
.ps-filter__btn:active:not(:disabled) {
  transform: scale(0.98);
}
.ps-filter__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ps-filter__btn--ghost {
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  color: var(--text);
}
.ps-filter__btn--ghost:active:not(:disabled) {
  background: var(--surface-container, var(--bg-elevated));
}

.ps-filter__btn--primary {
  background: var(--brand);
  border: 1px solid var(--brand);
  color: var(--text-on-brand);
}
.ps-filter__btn--primary:active:not(:disabled) {
  background: var(--brand-hover);
}

.ps-new__hint {
  margin: 32px auto;
  color: var(--text-tertiary);
  font-size: 13px;
}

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
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s;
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
    radial-gradient(120px 80px at 80% 60%, rgba(47, 115, 80, 0.12), transparent 55%), #fff;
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
  background: rgba(47, 115, 80, 0.1);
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
