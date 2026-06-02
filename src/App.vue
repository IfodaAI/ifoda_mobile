<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { useAppLocationStore } from './stores/appLocation'
import { useUiStore } from './stores/ui'
import { useDeepLink } from './composables/useDeepLink'
import { useResumablePolling } from './composables/useResumablePolling'
import { useAppLocationProfile } from './composables/useAppLocationProfile'
import ToastHost from './components/ToastHost.vue'
import OfflineBanner from './components/OfflineBanner.vue'
import { useOnlineStatus } from './composables/useOnlineStatus'
import ConfirmDialogHost from './components/ConfirmDialogHost.platform.vue'
import { BottomNav, type BottomNavItem } from './components/ui/BottomNav'
import { Package, ShoppingCart, PackageOpen, User } from '@lucide/vue'
import { TopBar } from './components/ui/TopBar'
import BasketTopButton from './components/BasketTopButton.vue'
import RegionDistrictModal from './components/RegionDistrictModal.vue'

const auth = useAuthStore()
const appLocation = useAppLocationStore()
const ui = useUiStore()
useDeepLink() // ← Deep link listener setup
useAppLocationProfile() // lokatsiya, ob-havo, check_user, viloyat modal
const { isOnline } = useOnlineStatus()
const route = useRoute()
// Grab the Router instance synchronously from setup() — composables that
// rely on inject() must not be called after an `await` in onMounted.
const router = useRouter()

const showNav = computed(() => Boolean(route.meta.showNav))

const navItems = computed<BottomNavItem[]>(() => [
  {
    key: 'products',
    label: 'Mahsulotlar',
    to: '/products',
    icon: Package,
    active: route.path === '/products',
  },
  {
    key: 'basket',
    label: 'Savat',
    to: '/basket',
    icon: ShoppingCart,
    active: route.path === '/basket' || route.path.startsWith('/basket/'),
  },
  {
    key: 'chat',
    label: 'Chat',
    to: '/chat',
    fab: true,
    active: route.path === '/chat',
  },
  {
    key: 'orders',
    label: 'Buyurtmalar',
    to: '/orders',
    icon: PackageOpen,
    active: route.path === '/orders' || route.path.startsWith('/orders/'),
  },
  {
    key: 'account',
    label: 'Hisob',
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
// Yangi sticky TopBar o'zi safe-top + 44/64px joy egallaydi.
// Shell faqat TopBar yo'q paytda safe-top reservation qiladi.
const shellStyle = computed(() => ({
  paddingTop: showTopBar.value ? '0' : 'var(--safe-top-padded, var(--safe-area-inset-top, 0px))',
}))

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
      <img src="/logo.png" alt="" class="app-nav__logo" />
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
  width: 100%;
  height: 100%;
}

.app-shell.with-nav {
  /* BottomNav: 60px (nav) + 8px (gap) + 22px (FAB raise) + breathing ≈ 96px */
  padding-bottom: calc(96px + var(--safe-bottom, 0px));
}

/* Chat FAB — logo PNG ko'rinishi uchun surface fonli + brand ring */
.app-nav .bn__item--fab {
  background: var(--bg-elevated) !important;
  box-shadow:
    0 0 0 2px var(--brand) inset,
    0 8px 24px -6px var(--brand-tint-strong) !important;
}
.app-nav__logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
  display: block;
}
</style>
