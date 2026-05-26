# Ifoda Mobile — Dizayn tizimi va sahifa redizayni

> Bu hujjat ertangi Claude sessiyasi uchun. Loyihada nima qilindi, qanday ishlaydi, va keyin nima qilish kerakligi to'liq yozilgan.

**Sana:** 2026-05-25
**Loyiha:** `D:/work/ifoda_mobile/`
**Tech stack:** Vue 3 (Composition API) + Vite 8 + Capacitor 8 + Pinia + Vue Router 5

---

## 1. Maqsad va asosiy qaror

**Foydalanuvchi xohishi:** Ifoda mobile ilovasi uchun **iOS va Android'ga alohida native-look dizayn**. Capacitor WebView ichida ishlaydi, lekin ikkala platforma o'z native his-tuyg'usini qaytarishi kerak.

**Tanlangan dizayn yo'nalishi:**
- **iOS** — Liquid Glass (iOS 26, WWDC 2025) — glass surfaces, blur, opacity press, apple spring motion
- **Android** — Material 3 Expressive (Android 16, Sept 2025) — spring motion, pill shapes, ripple, M3 elevation
- **Ohang:** "Trust / klassik" — yangi dizayn tili **vazmin** qo'llanilgan (baqirmaydi)
- **Dark mode:** ikkala platformada boshidanoq

**Brand rang:** Tailwind 4 green oilasi (foydalanuvchi `oklch(62.7% .194 149.214)` so'radi — bu `#16A34A` / green-600).

---

## 2. Arxitektura — Platform resolver

### 2.1 Vite resolver

Faylga `.platform.{ext}` qo'shilsa, Vite build vaqtida `.ios.{ext}` yoki `.android.{ext}` ni tanlaydi. Foydalanuvchi import qiladi:

```ts
import { Button } from './Button.platform.vue'
```

`vite.config.ts` da plugin (`platformResolver`):
- iOS uchun: `--mode ios` yoki `IFODA_PLATFORM=ios` env
- Android: `--mode android` yoki `IFODA_PLATFORM=android`
- Resolver `.platform.vue` va `.platform.css` ham ishlaydi (regex bilan har qanday extension'ni qabul qiladi)

### 2.2 Skriptlar

```json
"dev:ios": "vite --mode ios",
"dev:android": "vite --mode android",
"build:ios": "run-p type-check \"build-only -- --mode ios\"",
"build:android": "run-p type-check \"build-only -- --mode android\""
```

### 2.3 Hozirgi dev serverlar

```bash
# Ikkala port'da bir vaqtda ishga tushiriladi (yonma-yon solishtirish uchun)
npm run dev:ios       # http://localhost:5173
npm run dev:android   # http://localhost:5174
```

### 2.4 `__IFODA_PLATFORM__` global

Vite `define` orqali har bundle'ga inject qiladi (`'ios' | 'android'`). TypeScript decl `env.d.ts` da.

```vue
<script setup>
const platform = __IFODA_PLATFORM__
</script>
```

---

## 3. Dizayn tokenlar

**Joylashuv:**
- `src/assets/styles/tokens.ios.css` — Liquid Glass (light + dark)
- `src/assets/styles/tokens.android.css` — M3 Expressive (light + dark)

`src/main.ts` da `'./assets/styles/tokens.platform.css'` import qilinadi → resolver to'g'ri faylni tanlaydi.

### 3.1 Dark mode

**Avval `@media (prefers-color-scheme: dark)` ishlatilgan edi — endi `[data-theme='dark']`** orqali manual override mumkin.

`main.ts` Vue mount'dan oldin `data-theme` atributini qo'yadi (light flash bo'lmasligi uchun):

```ts
const stored = localStorage.getItem('ifoda-theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const theme = stored ?? (prefersDark ? 'dark' : 'light')
document.documentElement.dataset.theme = theme
```

### 3.2 `useTheme` composable

`src/composables/useTheme.ts` — module-level singleton, har joydan chaqirilsa bir xil reactive ref qaytaradi.

```ts
const theme = useTheme()
theme.mode.value          // 'light' | 'dark' | 'system'
theme.resolved.value      // 'light' | 'dark'
theme.setMode('dark')
theme.toggle()
```

OS preference o'zgarsa avtomatik kuzatadi (`matchMedia` listener), agar mode `system` bo'lsa.

### 3.3 Asosiy tokenlar (ikkala platformada bir xil nom)

```css
/* Color */
--bg, --bg-elevated, --surface, --surface-elevated
--brand, --brand-hover, --brand-soft (gradient uchun)
--brand-tint, --brand-tint-strong (yorqinroq tint)
--text, --text-secondary, --text-tertiary, --text-quaternary
--text-on-brand, --separator, --border
--success, --warning, --danger, --info
--accent (#F59E0B amber — agro-tech detallari uchun)

/* Spacing & shape */
--space-1..12 (4/8/12/16/20/24/32/48)
--radius-xs..2xl + --radius-pill

/* Typography (platform-spesifik) */
--font-sans, --font-display
--text-body, --text-headline, --text-title2 (iOS)
--text-body-lg, --text-title-md, --text-headline-md (Android)

/* Motion */
--ease-apple (iOS), --ease-emphasized (Android M3)
--dur-fast/base/slow

/* Safe area */
--safe-top, --safe-bottom (env() asoslangan)
```

### 3.4 Brand ranglar (Tailwind 4 green)

| Token | Light | Dark |
|---|---|---|
| `--brand` | `#16A34A` (green-600) | `#4ADE80` (green-400) |
| `--brand-hover` | `#15803D` (green-700) | `#22C55E` (green-500) |
| `--brand-soft` | `#22C55E` | `#86EFAC` (green-300) |
| `--brand-tint` (iOS) | `rgba(22,163,74,0.12)` | `rgba(74,222,128,0.18)` |
| `--brand-tint` (Android) | `#DCFCE7` (green-100) | `#14532D` (green-900) |

### 3.5 Legacy aliaslar

Eski kod `--color-primary`, `--color-bg`, `--color-text` kabilarni ishlatadi — barchasi yangi tokenlarga **mapping** qilingan token fayllar oxirida.

---

## 4. Dizayn tizimi — 25 ta komponent

**Joylashuv:** `src/components/ui/<Name>/`

Har bir komponent papka:
- `<Name>.ios.vue` + `<Name>.android.vue` (platform-spesifik bo'lsa)
- yoki `<Name>.vue` (shared)
- `index.ts` — barrel export

### 4.1 Inventarizatsiya

| Kategoriya | Komponent | Platform | Asosiy props/slots |
|---|---|---|---|
| **Tugma & Action** | Button | iOS + Android | variant (primary/secondary/tonal/ghost/danger), size (sm/md/lg), block, loading, iconOnly, leading/trailing slot |
|  | Switch | iOS + Android | v-model bool |
|  | Stepper | iOS + Android | v-model number, min/max/step/precision/unit |
| **Form** | Input | Shared (iOS stil) | v-model, label, helper, error, type, inputmode, clearable, leading/trailing |
|  | Textarea | Shared | v-model, label, helper, maxlength, showCounter |
|  | Checkbox | iOS + Android | v-model, indeterminate, label |
|  | Radio | iOS + Android | v-model, value, name |
|  | Select | Shared (Sheet asosida) | v-model, options[{label,value}], multiple |
| **Display** | Card | iOS + Android | variant (filled/elevated/outlined/tonal/glass), padding, clickable, slots: media/header/footer |
|  | Avatar | Shared | src, name, size (xs-xl), shape (circle/square), status, ring |
|  | Badge | Shared | value, max, dot, floating, variant (brand/danger/...) |
|  | Chip | iOS + Android | variant, size, selected, selectable, removable |
| **Layout / Nav** | TopBar | iOS + Android | title, showBack, large, transparent, scrolled, leading/trailing slot |
|  | BottomNav | iOS + Android | items[{key,label,fab,...}], v-model index, icon slots |
|  | Tabs | iOS + Android | v-model, items[{label,value}] (iOS segmented, Android underline) |
|  | Divider | Shared | orientation, inset, label slot |
| **Feedback** | Sheet | iOS + Android | v-model open, title, subtitle, showClose, dismissible, swipeable, fullHeight |
|  | Dialog | iOS + Android | v-model, title, message, variant (default/danger/success/info), cancelText/confirmText, stackedActions |
|  | Alert | Shared | tone (info/success/warning/danger/brand), title, message, dismissible, banner |
|  | EmptyState | Shared | title, message, icon, tone, size, actions slot |
|  | (ToastHost) | LEGACY | hali yangi dizayndan o'tmagan — `src/components/ToastHost.vue` |
| **Loading** | Skeleton | Shared | variant (text/circle/rect/rounded), width/height, animate |
|  | Spinner | Shared | size (xs/sm/md/lg/number), color (brand/on-brand/muted) |
|  | Progress | Shared | value 0-100, indeterminate, variant (brand/success/warning/danger) |
| **List** | ListItem | iOS + Android | title, subtitle, trailingText, variant (plain/inset/card), chevron, leading/trailing slot |
| **Composables** | useTheme | — | mode/resolved/setMode/toggle |

### 4.2 Demo sahifa

`src/views/DesignSystemView.vue` — route `/design-system`. Auth talab qilmaydi.

15 ta bo'lim — har bir komponent uchun real misollar:
- Buttons, Inputs, Cards, Sheets/Dialogs (variantlar)
- Top bar, Bottom nav, List items
- Chips (filter, removable), Avatar+Badge, Skeleton, EmptyState
- Form components (Checkbox/Radio/Stepper/Select/Textarea)
- Tabs, Utilities (Divider/Spinner/Progress/Alert)
- Color tokens, Typography
- Theme toggle (yuqori o'ng burchakda)

### 4.3 Platform farqlari konsepsiyasi

**Foydalanuvchi qarori:** ko'pchilik komponent platform-spesifik. Lekin ba'zilarini **shared** qildik (Input, Textarea, Select va h.k.) — chunki form'lar uchun ikkala platformada bir xil iOS Liquid Glass stilini afzal ko'rdi.

**Foydali pattern** — agar shared kerak bo'lsa:
```ts
// index.ts
export { default as Input } from './Input.ios.vue' // ikkala build'da iOS stilini ishlatadi
```

---

## 5. Sahifa redizayni — qilingan ishlar

### 5.1 LoginView — to'liq qayta yozildi

**Eski dizayn elementlari ham qoldirilmadi.** Logic (Telegram polling, mutex, exponential backoff) saqlangan.

**Yangi tuzilma:**
```
┌─────────────────────────────┐
│   [decorative glow blur]    │  ← yashil aurora (top-left + bottom-right)
│                             │
│         [🍀 logo]           │  ← public/logo.png (96px, drop shadow)
│         Ifoda               │  ← gradient title 44px
│   Agro Kimyo · maslahat...  │  ← tagline
│                             │
│  ─────── flex space ──────  │
│                             │
│  [⚠ Alert (kerak bo'lsa)]   │
│  [Telegram orqali kirish]   │  ← Button lg block, yashil gradient
│  🔒 Parolsiz · ~10s         │  ← trust row
│  Maxfiylik siyosati         │  ← ghost link (pastda)
└─────────────────────────────┘
```

**Polling holatda** tugma o'rniga **glass Card** ko'tariladi (swap animation):
- Spinner + "Telegram'da tasdiqlang"
- `12s` mono yashil
- Indeterminate Progress
- "Bekor qilish" ghost button

**Maxfiylik siyosati** — endi modal emas, **Sheet**. Ichida ListItem'lar (Telegram ID, tokenlar, kamera).

**Ishlatilgan komponentlar:** Button, Card (glass), Sheet, Alert, Spinner, Progress, ListItem.

### 5.2 Logo

`public/logo.png` — to'rt yaprokli yonca (yashil). Foydalanuvchi qo'shdi. LoginView'da ishlatildi. Boshqa joylarda ham ishlatish mumkin (`/logo.png` URL'i bilan).

---

## 6. Tuzatilgan muammolar

### 6.1 LoginView'da ikkita auto-hide toast

**Muammo:** Login sahifasida tepada 2 ta toast chiqib turardi (DEBUG NET 15s + "Internet bilan muammo" 4.2s) va UI'ni buzardi.

**Sabab:**
- `src/api/index.ts`'da temp debug bloki (DEBUG NET toast + window.alert) — har tarmoq xatosida ishlardi
- Polling har 3 soniyada qaytib API ga chaqiradi → toast'lar to'xtovsiz

**Tuzatish:**
1. **DEBUG NET bloki olib tashlandi** — endi DEV'da faqat `console.error`
2. **`_silent: true` flag** qo'shildi — request markirlangan bo'lsa interceptor toast chiqarmaydi:
   ```ts
   type RetriableRequestConfig = InternalAxiosRequestConfig & {
     _retry?: boolean
     _silent?: boolean
   }
   ```
3. `initTelegramAuth` va `checkTelegramAuth` — ikkalasi `_silent: true` (foydalanuvchining xohishi: "mobile ilova, toast kerak emas")
4. LoginView'da xato `humanizeApiError(err)` orqali Alert'da ko'rinadi — tugma yuqorisida

**Foydalanuvchining qoidasi:** Mobile ilovada toast kerak emas. Xatolar inline (Alert komponentida) ko'rsatilishi kerak.

---

## 7. Hozir dev mode

**Background dev serverlar:**
- iOS — http://localhost:5173 (background bash id: `b0scsmc2x`)
- Android — http://localhost:5174 (background bash id: `bh171yoqe`)

**LAN'da telefondan ko'rish:** `http://192.168.1.4:5173` (ham 5174).

**HMR ishlaydi** — Vue komponent yoki CSS o'zgarsa brauzer darhol yangilanadi.

**Build tekshirish:**
```bash
cd /d/work/ifoda_mobile
npx vite build --mode ios     # tekshirish
npx vite build --mode android
```

---

## 8. Keyingi qadamlar — qaysi sahifalar qoldi

Login tugadi. Ifoda mobile loyihada redizayn qilinishi kerak bo'lgan **boshqa view'lar:**

| View | Holat | Asosiy komponentlar |
|---|---|---|
| ✅ **LoginView** | Tayyor (yangi dizayn) | Button, Card glass, Sheet, Alert, Spinner, Progress, ListItem |
| ⏳ **ProductsView** | Eski | TopBar (large), Chip (filter), Card (product), Skeleton, EmptyState |
| ⏳ **ProductDetailView** | Eski | TopBar, Card (media), Stepper, Button |
| ⏳ **BasketView** | Eski | ListItem + Stepper, Sheet (checkout), EmptyState |
| ⏳ **OrdersView** | Eski | TopBar, Tabs (Faol/Yo'lda/Tugagan), ListItem cards, EmptyState |
| ⏳ **OrderDetailView** | Eski | TopBar, Card, ListItem, Badge (status) |
| ⏳ **AccountView** | Eski | TopBar (large), Avatar, Settings ListItems, Switch |
| ⏳ **ChatView** | Eski (murakkab) | Custom Message bubbles, MessageInput, scroll behavior |

**Asosiy qoida (foydalanuvchidan):** "Hozirgi dizayndan hech narsa qoldirmaymiz — bizning dizayn planimiz bo'yicha boshidan yoziladi." Logic (auth, polling, store mutations, API calls) saqlanadi, faqat template + style butunlay yangidan.

### 8.1 Hozirda hali yangilanmagan/legacy komponentlar

`src/components/` da turgan eski komponentlar — bularning ba'zilari yangi UI'ga moslashtirilishi yoki almashtirilishi kerak:

- **BottomNav.vue** (`src/components/BottomNav.vue`) — App.vue ishlatadi. **Yangi `ui/BottomNav`** bilan almashtirilishi kerak. Hozir eski versiya routing'ga bog'liq, item'lar inline yozilgan.
- **TopBar.vue** (`src/components/TopBar.vue`) — App.vue da. **Yangi `ui/TopBar`** bilan almashtirilishi kerak.
- **ToastHost.vue** — eski stil. Foydalanuvchi mobile'da toast'larni xohlamaydi — bu komponentni butunlay olib tashlash yoki inline Alert'larga o'tkazish.
- **MessageBubble, MessageInput** — ChatView uchun, alohida ko'rib chiqilishi kerak.
- **LoadingIndicator, OfflineBanner** — yangi tokenlar bilan moslashtirish kerak.
- **ConfirmDialogHost** — endi `ui/Dialog` bor, eski host kerak emas. Migration kerak.
- **RegionDistrictModal** — alohida ko'rib chiqilishi kerak.
- **DosageCalculator, BranchMapPreview, LocationPicker, WeatherIcon** — feature-spesifik, asta-sekin.

### 8.2 Tavsiya etilgan tartib

1. **App.vue'ni yangi `ui/TopBar` va `ui/BottomNav`'ga ko'chirish** — barcha sahifalarga ta'sir qiladi
2. **ProductsView** (eng ko'p ko'riladigan sahifa)
3. **AccountView** (settings + profil, ListItem'lar bilan oson)
4. **BasketView** (Stepper, EmptyState)
5. **OrdersView + OrderDetailView** (Tabs + status badges)
6. **ProductDetailView**
7. **ChatView** (eng murakkab, alohida session)

### 8.3 ToastHost'ni hal qilish

Foydalanuvchi aniq aytdi: **"Mobile ilova, toast kerak emas."** Variants:
- A) `ToastHost`ni butunlay olib tashlash, har joyda inline Alert ishlatish
- B) `ToastHost`ni faqat snackbar (success/info) uchun qoldirish, error'lar inline bo'lsin
- C) `useUiStore.toast()` chaqiruvlarini avtomatik Snackbar'ga o'tkazish

Eng yaxshi yo'l — **A variant**. Har sahifa o'z `error` ref'iga ega, Alert'da ko'rsatadi. Lekin global `unhandledrejection` handler'i toast'siz qoldi — uni qanday hal qilish?

Mumkin yo'l: butun ilova darajasida bir umumiy `Banner` komponenti yuqorida (sticky), `useUiStore.toasts`'ni shu joyga tortish va eski stil emas yangi `Alert`'da render qilish. Yoki butunlay olib tashlash va xatolarni faqat har view ichida ko'rsatish.

---

## 9. Muhim conventions

### 9.1 Imports

```ts
// To'g'ri
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

// Yangi composables
import { useTheme } from '@/composables/useTheme'
```

`@` alias `src/`'ga tushadi (`vite.config.ts`).

### 9.2 API toast'lar

Yangi API chaqiruvlar yaratganda — agar xato inline ko'rsatilishi kerak bo'lsa:

```ts
const response = await api.get('/path', {
  _silent: true,
} as Parameters<typeof api.get>[1])
```

Keyin view'da:
```ts
catch (err) {
  error.value = humanizeApiError(err) ?? 'Default fallback'
}
```

### 9.3 Vue scoped CSS va deep selectors

Komponentlar `<style scoped>` ishlatadi. Slot ichidagi elementlarga style berish uchun `:deep(.class)` ishlatildi (masalan Card'da `:deep(.card-title)`).

### 9.4 Safe area

Har full-screen view safe-area'ni hisobga olishi kerak:
```css
padding: calc(var(--safe-top) + 16px) 24px calc(var(--safe-bottom) + 24px);
```

iPhone notch, Dynamic Island, home indicator uchun.

### 9.5 Animations va reduced motion

Har komponentda `@media (prefers-reduced-motion: reduce)` bloki bor — animatsiyalar o'chirilgan yoki sekinlatilgan. Yangi komponent qo'shganda buni ham qo'shing.

### 9.6 Brand mark

`/logo.png` — to'rt yaprokli yonca, yashil. Login'da ishlatildi. Boshqa joylarda kerak bo'lsa:
```vue
<img src="/logo.png" alt="Ifoda" />
```

---

## 10. Build hisoboti

Hozirgi bundle hajmlari:

```
iOS:
  CSS: ~70 KB / ~11 KB gzip
  JS (main): ~510 KB / ~175 KB gzip

Android:
  CSS: ~70 KB / ~11 KB gzip
  JS (main): ~510 KB / ~175 KB gzip
```

Vite warning ("chunks larger than 500kB") — leaflet va main bundle bir biriga yaqin. Keyinroq code splitting bilan hal qilinadi.

---

## 11. Ochiq vazifalar / TODO

- [ ] `App.vue`'ni yangi `ui/TopBar` + `ui/BottomNav` ga ko'chirish
- [ ] `ToastHost`ni qaror qabul qilish (olib tashlash yoki inline'ga o'tkazish)
- [ ] `ConfirmDialogHost`ni `ui/Dialog`ga migration
- [ ] Eski `BottomNav.vue`, `TopBar.vue` ni o'chirish (yangisi qo'llanilgach)
- [ ] ProductsView redizayn
- [ ] Boshqa view'larni navbatma-navbat qayta yozish
- [ ] ChatView (eng murakkab) — alohida session
- [ ] Bundle code splitting (leaflet alohida chunk)
- [ ] Real qurilmada (iOS/Android) Capacitor build sinash

---

## 12. Sessionni boshlashda nima qilish kerak

1. **Dev server'larni qayta ishga tushiring** (avvalgi bash session'lardan keyin):
   ```bash
   cd /d/work/ifoda_mobile
   npm run dev:ios       # boshqa terminalda
   npm run dev:android   # boshqa terminalda
   ```

2. **Demo sahifani ochib ko'ring:** http://localhost:5173/design-system

3. **Hozirgi yangi sahifa:** http://localhost:5173/login (logout qiling avval agar kirgan bo'lsangiz)

4. **Foydalanuvchi qaysi sahifani so'rasa**, yuqoridagi tartibga amal qilib qayta yozing — eski dizaynni butunlay tashlang, faqat logic'ni saqlang.

5. **Komponentlar etishmasa**, avval `ui/`'ga qo'shing, keyin sahifada ishlating. Demo sahifaga ham misol qo'shing.

---

## Foydali fayllar (tezroq topish uchun)

```
src/
├── assets/styles/
│   ├── tokens.ios.css          # iOS Liquid Glass tokens
│   └── tokens.android.css      # Android M3 tokens
├── components/ui/              # 25 ta yangi komponent (har birida index.ts + .ios/.android yoki shared .vue)
├── composables/
│   └── useTheme.ts             # Manual light/dark switch
├── views/
│   ├── DesignSystemView.vue    # Showcase — barcha komponentlar
│   ├── LoginView.vue           # ✅ Yangi dizayn
│   └── ...                     # Boshqalari hali eski
├── api/
│   ├── index.ts                # Axios interceptor + _silent flag
│   └── auth.ts                 # Telegram auth (initTelegramAuth, checkTelegramAuth)
├── stores/
│   ├── auth.ts                 # Authentication store
│   └── ui.ts                   # UI store (toasts — endi kerak emas)
├── router/index.ts             # Routes + /design-system + /login
├── main.ts                     # Pre-mount theme application
├── env.d.ts                    # TS decl (__IFODA_PLATFORM__, .platform.vue)
└── App.vue                     # Hali eski TopBar/BottomNav ishlatadi

vite.config.ts                  # Platform resolver
package.json                    # dev:ios/android, build:ios/android
public/logo.png                 # Brand logo (4-leaf clover)
```

---

**Tayyor — ertaga shu hujjat asosida ish boshlasak bo'ladi.**

---

# 📌 Sessiya yangilanishi — 2026-05-26

Bugungi sessiyada **BottomNav**, **TopBar** va **ProductsView** to'liq qayta yozildi. Quyida bu sessiyadagi qo'shimchalar va hozirgi holat.

## ✅ Bugun tugatilgan

### BottomNav migration
- Eski `components/BottomNav.vue` → yangi `components/ui/BottomNav` ga ko'chirildi (App.vue'da)
- **5 tab + FAB markaz:**
  1. Mahsulotlar — `Package` (lucide)
  2. Savat — `ShoppingCart` (lucide)
  3. **Chat** — markazdagi FAB, `/logo.png` ko'rsatadi (yashil ring + surface fon)
  4. Buyurtmalar — `PackageOpen` (lucide)
  5. Hisob — `User` (lucide)
- `@lucide/vue` o'rnatildi (deprecated `lucide-vue-next` o'rniga)
- **Route meta yangilandi:**
  - `/chat` — `showNav: false`
  - `/products/:id` — `showNav: false`
- **Android tab style** yaxshilandi: aktiv tab fon to'liq nav balandlikni egallaydi (8px radius)

### TopBar migration
- Eski `components/TopBar.vue` (`position: fixed`) → yangi `ui/TopBar` (`position: sticky`)
- `handleBack()` App.vue'ga ko'chirildi: `router.back()` yoki fallback `/products`
- Slot `#right` → `#trailing`
- `shellStyle.paddingTop` showTopBar bo'lganda `'0'` — yangi sticky TopBar o'zi joy egallaydi

### Sheet padding moslashi
- iOS + Android Sheet x-padding `14px` ga tushirildi (header/body/footer) — ichi kengroq

### ProductsView — 0 dan yangidan
Eski template to'liq `<template v-if="false">` ichida saqlangan. Script-block (`onMounted`, `reload`, `fetchMore`, IntersectionObserver, barcha watch'lar) o'zgarmagan. Yangi UI `.ps-new` ichida bosqichma-bosqich qurildi:

**1. Sticky header (CSS Grid layout)**
- `grid-template-columns: 1fr 40px 40px` ↔ `40px 1fr 0px` (searching) — smooth 420ms apple-spring
- Weather chip (flex-start, padding 14px) — ob-havo icon + temp + shahar
- **Search expand pattern** — icon bosilganda input width `0` → `flex:1` (Apple Notes stilida)
- Filter icon (`SlidersHorizontal`) — Sheet ochadi, searching paytida fade out
- Invisible elementlar `width: 0` (icon to'g'ri markazda turishi uchun)

**2. AI Tip card (compact)**
- Brand-tint flat fon (gradient olib tashlandi), 28×28 icon
- Sun/CloudRain/Wind dynamic mapping (`tipIconComponent` computed)
- 2 qator clamp text + "AI dan batafsil so'rash" link (oddiy text, pill emas)
- Enter/leave: slide-down + max-height transition

**3. Filter Sheet — ifoda-market pattern**
- **Draft state pattern:** `draftCategoryId`, `draftSubcategoryId`, `draftSubcategories`
- Apply gacha real state'ga commit yo'q (refetch trigger qilmaydi)
- Kategoriya pills + Subkategoriya pills (kategoriya tanlanganda)
- Footer: **Tozalash** (ghost) + **Qo'llash** (primary brand) — 48px height
- `watch(showFilterSheet)` Sheet ochilganda current state → draft'ga ko'chiradi va lazy load qiladi

**4. Product grid + cards**
- 2 ustun mobile, 3 ustun ≥600px (12px gap)
- Card: 1:1 media + name (2 qator clamp, 13px) + price (14px qalin)
- **Savat indikatori:** SKU badge o'rniga `🛒 Savatda` brand pill
  - `cartStore.items` dan `basketProductIds` Set (O(1) lookup)
  - `isInBasket(productId)` reactive — savatga qo'shilganda darhol yangilanadi

**5. Image perf (A+B+C kombinatsiya — backend o'zgartirilmagan)**
- **A:** Birinchi 6 card `loading="eager"` + `fetchpriority="high"`
- **B:** Shimmer overlay rasm yuklanmaguncha (`@load` / `@error` event)
- **C:** Rasm fade-in 260ms + scale(1.04 → 1) blur-up effekti
- `loadedImages = ref<Set<string>>` reactive tracking

**6. Skeleton (universal)**
- Token-agnostic: `color-mix(in srgb, var(--text) 6%, var(--bg-elevated))` — iOS va Android ikkalasida ko'rinadi (eski `--surface-container` faqat Android'da bor edi)
- Pseudo-element shimmer (1.4s ease-in-out, translateX)
- **`isLoading = ref(true)`** boshlang'ich — empty flash bo'lmaydi
- Initial loading: 6 skeleton, infinite scroll loading: 4 skeleton grid ichida
- `prefers-reduced-motion` respected

**7. Infinite scroll**
- IntersectionObserver (root: window, rootMargin: 400px)
- **`watch(moreSentinel)`** — `hasMore` toggle bo'lganda observer re-attach
- End marker: "— Hammasi shu —"
- Eski `document.body.style.overflow = 'hidden'` lock olib tashlandi (yangi layout body scroll'da)

**8. Scroll-to-top FAB**
- Brand yashil gradient (Chat FAB bilan uyg'un)
- 48×48 dumaloq, `text-on-brand` icon
- `window.scrollY > 320` bo'lganda Transition fade + scale + translateY
- BottomNav tepasidan 96px + safe-bottom
- Smooth `window.scrollTo({ behavior: 'smooth' })`

### Tozalashlar
- **LoadingIndicator butunlay olib tashlandi** (App.vue'da). Eski global "Yuklanmoqda..." toast HANDOVER qoidasiga zid edi.
- Eski `ProductsView`'dagi body scroll lock olib tashlandi.

## 📊 Yangilangan loyiha holati

| View | Holat |
|---|---|
| ✅ **LoginView** | Yangi dizayn |
| ✅ **BottomNav** (App.vue) | `ui/BottomNav` + lucide + Android tab to'liq fon |
| ✅ **TopBar** (App.vue) | `ui/TopBar` sticky + handleBack |
| ✅ **ProductsView** | To'liq qayta yozildi (header + AI tip + filter sheet + grid + infinite scroll + FAB) |
| ⏳ **ProductDetailView** | Keyingi navbatda |
| ⏳ **BasketView** | |
| ⏳ **OrdersView, OrderDetailView** | |
| ⏳ **AccountView** | |
| ⏳ **ChatView** | Eng murakkab — alohida session |

## 🔧 Foydalanish

```bash
# iOS dev
npm run dev:ios       # http://localhost:5173

# Android dev — strictPort qo'shildi
npm run dev:android   # http://localhost:5175
```

## 📝 Eslatma

- Eski `components/BottomNav.vue`, `TopBar.vue`, `LoadingIndicator.vue` hozircha o'chirilmadi — barcha view'lar tugagandan keyin toza qilamiz
- ProductsView eski template `<template v-if="false">` ichida — kerak bo'lsa qaytarish oson
- `cartStore` reactive integration ProductsView'da ishlamoqda — keyingi view'larda ham shu pattern ishlatamiz
- Filter Sheet'dagi **draft state pattern** boshqa multi-option Sheet'larda ham ishlatish mumkin

