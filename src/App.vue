<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from './stores/auth'
import { useAppLocationStore } from './stores/appLocation'
import { useUiStore } from './stores/ui'
import { useDeepLink } from './composables/useDeepLink'
import { useResumablePolling } from './composables/useResumablePolling'
import { useAppLocationProfile } from './composables/useAppLocationProfile'
import { useSystemBars } from './composables/useSystemBars'
import ToastHost from './components/ToastHost.vue'
import OfflineBanner from './components/OfflineBanner.vue'
import { useOnlineStatus } from './composables/useOnlineStatus'
import ConfirmDialogHost from './components/ConfirmDialogHost.platform.vue'
import { BottomNav, type BottomNavItem } from './components/ui/BottomNav'
import { Package, ShoppingCart, PackageOpen, User } from '@lucide/vue'
import { TopBar } from './components/ui/TopBar'
import BasketTopButton from './components/BasketTopButton.vue'
import RegionDistrictModal from './components/RegionDistrictModal.vue'

const { t } = useI18n()
const auth = useAuthStore()
const appLocation = useAppLocationStore()
const ui = useUiStore()
useDeepLink() // ← Deep link listener setup
useAppLocationProfile() // lokatsiya, ob-havo, check_user, viloyat modal
useSystemBars() // per-route status/nav bar ranglari (Android 15+ edge-to-edge)
const { isOnline } = useOnlineStatus()
const route = useRoute()
// Grab the Router instance synchronously from setup() — composables that
// rely on inject() must not be called after an `await` in onMounted.
const router = useRouter()

const showNav = computed(() => Boolean(route.meta.showNav))

const navItems = computed<BottomNavItem[]>(() => [
  {
    key: 'products',
    label: t('nav.products'),
    to: '/products',
    icon: Package,
    active: route.path === '/products',
  },
  {
    key: 'basket',
    label: t('nav.basket'),
    to: '/basket',
    icon: ShoppingCart,
    active: route.path === '/basket' || route.path.startsWith('/basket/'),
  },
  {
    key: 'chat',
    label: t('nav.chat'),
    to: '/chat',
    fab: true,
    active: route.path === '/chat',
  },
  {
    key: 'orders',
    label: t('nav.orders'),
    to: '/orders',
    icon: PackageOpen,
    active: route.path === '/orders' || route.path.startsWith('/orders/'),
  },
  {
    key: 'account',
    label: t('nav.account'),
    to: '/account',
    icon: User,
    active: route.path === '/account' || route.path.startsWith('/account/'),
  },
])
const showTopBar = computed(() => Boolean(route.meta.showTopBar))
const topBarTitle = computed(() => ui.topBarTitleOverride || String(route.meta.topBarTitle || ''))
const showTopBarBasket = computed(() => Boolean(route.meta.showTopBarBasket))

/**
 * Top inset strategy:
 * - Always reserve iOS safe-area-top (notch / Dynamic Island) so page
 *   content never slides under the status bar.
 * - When a TopBar is shown, add its 56px height on top of the safe-area.
 *
 * We always emit `paddingTop` (even when it's just safe-area) so WebView
 * gets a concrete value to measure against.
 *
 * Use CSS vars so we can support both iOS safe-area syntaxes:
 * `env()` (modern) and `constant()` (older WebViews).
 */
// Layout endi flex column: TopBar (auto), .app-shell (flex:1, scroll), BottomNav
// (auto). Hech qaysisi fixed/sticky emas — body lock qilingani uchun TopBar va
// BottomNav o'z joyida tabiiy ravishda turadi. Shu sababli .app-shell'ga
// padding-top/bottom kerak emas. Status bar WebView'dan tashqarida (overlay
// off), shuning uchun safe-top ham 0.
const shellStyle = computed(() => ({}))

function handleBack() {
  const state = router.options.history.state
  const canGoBack = Boolean(state?.back)
  if (canGoBack) router.back()
  else router.replace('/products')
}

onMounted(async () => {
  // 1. App startup da storage dan tokens o'qish
  await auth.loadFromStorage()

  // 2. Agar polling token saqlangan bo'lsa, resume qilish
  await useResumablePolling(router)

  if (auth.accessToken && !auth.user) {
    try {
      await auth.fetchCurrentUser()
    } catch {
      // ignore
    }
  }
})
</script>

<template>
  <TopBar v-if="showTopBar" :title="topBarTitle" show-back @back="handleBack">
    <template v-if="showTopBarBasket" #trailing>
      <BasketTopButton />
    </template>
  </TopBar>
  <RegionDistrictModal v-model="appLocation.showRegionModal" />

  <div
    class="app-shell"
    :class="{ 'with-nav': showNav, 'with-top': showTopBar }"
    :style="shellStyle"
  >
    <RouterView />
  </div>
  <BottomNav v-if="showNav" :items="navItems" class="app-nav">
    <template #icon-chat>
      <img src="/logo-white.png" alt="" class="app-nav__logo" />
    </template>
  </BottomNav>
  <OfflineBanner :is-online="isOnline" />
  <ToastHost />
  <ConfirmDialogHost />
</template>

<style>
/* Design tokens live in src/assets/styles/tokens.platform.css
   (resolved to tokens.ios.css or tokens.android.css at build time). */

#app {
  /* Flex column shell so TopBar / .app-shell / BottomNav each claim their own
     row. The middle row is the only vertical scroller. */
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-shell {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}

/* FAB on the bottom nav cuts above the bar — reserve breathing room at the
   bottom of the scroll content so the last items aren't covered by the FAB. */
.app-shell.with-nav {
  padding-bottom: 28px;
}

/* Chat FAB — brand primary fon + logo-white. Dark/light farq qilmaydi:
   ikkisida ham brand to'liq fon, oq logo. */
.app-nav .bn__item--fab {
  background: var(--brand) !important;
  box-shadow: 0 8px 24px -6px var(--brand-tint-strong) !important;
}
.app-nav__logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
  display: block;
}
</style>
