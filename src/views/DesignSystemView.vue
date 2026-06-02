<template>
  <div class="ds">
    <header class="ds__header">
      <div class="ds__header-top">
        <div class="ds__platform">
          <span class="ds__dot" :class="`ds__dot--${platform}`" />
          <span class="ds__platform-name">{{
            platform === 'ios' ? 'iOS · Liquid Glass' : 'Android · Material 3 Expressive'
          }}</span>
        </div>
        <div class="ds__theme-toggle">
          <svg
            class="ds__theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <template v-if="!isDark">
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
              />
            </template>
            <template v-else>
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </template>
          </svg>
          <Switch v-model="isDark" />
        </div>
      </div>
      <h1 class="ds__title">Design System</h1>
      <p class="ds__subtitle">Trust / klassik ohang. Yangi dizayn tili — vazmin qo'llanilgan.</p>
    </header>

    <!-- ============== BUTTONS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Buttons</h2>

      <div class="ds__group">
        <p class="ds__label">Primary</p>
        <div class="ds__row">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Variants</p>
        <div class="ds__row">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tonal">Tonal</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">States</p>
        <div class="ds__row">
          <Button :loading="loading" @click="toggleLoading">
            {{ loading ? '' : 'Click to load' }}
          </Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Block (full-width)</p>
        <div class="ds__col">
          <Button block>Telegram orqali kirish</Button>
          <Button block variant="secondary">Boshqa yo'l bilan</Button>
          <Button block variant="ghost">Bekor qilish</Button>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Accent — amber detallari</p>
        <div class="ds__row">
          <span class="ds__badge">YANGI</span>
          <span class="ds__badge ds__badge--accent">CHEGIRMA</span>
          <span class="ds__chip"> <span class="ds__chip-dot" /> Faol </span>
        </div>
        <div class="ds__accent-card">
          <div class="ds__accent-card-icon" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
              />
            </svg>
          </div>
          <div class="ds__accent-card-text">
            <div class="ds__accent-card-title">Bugun quyoshli ob-havo</div>
            <div class="ds__accent-card-sub">Dalada ishlash uchun ideal kun</div>
          </div>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Icon + label</p>
        <div class="ds__row">
          <Button>
            <template #leading>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </template>
            Davom etish
          </Button>

          <Button variant="secondary">
            Yuklab olish
            <template #trailing>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
            </template>
          </Button>

          <Button variant="tonal" icon-only aria-label="Yopish">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        </div>
      </div>
    </section>

    <!-- ============== INPUTS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Inputs</h2>

      <div class="ds__group">
        <p class="ds__label">Basic</p>
        <div class="ds__col">
          <Input
            v-model="name"
            label="Ism va familiya"
            placeholder="Ibrohim Ahmedov"
            autocomplete="name"
          />

          <Input
            v-model="phone"
            label="Telefon raqami"
            placeholder="+998 XX XXX XX XX"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            helper="Faqat O'zbekiston raqamlari"
          />

          <Input
            v-model="email"
            label="Email"
            placeholder="email@misol.uz"
            type="email"
            inputmode="email"
            autocomplete="email"
            clearable
          />

          <Input
            v-model="password"
            label="Parol"
            placeholder="Kamida 8 belgi"
            type="password"
            autocomplete="new-password"
            helper="Harf, raqam va belgi bo'lsin"
          />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Leading / trailing</p>
        <div class="ds__col">
          <Input v-model="search" placeholder="Mahsulot qidirish..." clearable>
            <template #leading>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </template>
          </Input>

          <Input
            v-model="filledOutlined"
            label="Miqdor"
            placeholder="0.00"
            type="number"
            inputmode="decimal"
          >
            <template #trailing>
              <span style="color: var(--text-tertiary); font-size: 14px; font-weight: 500">kg</span>
            </template>
          </Input>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">States</p>
        <div class="ds__col">
          <Input
            v-model="errorVal"
            label="Email"
            placeholder="email@misol.uz"
            type="email"
            error="Noto'g'ri email format"
          />

          <Input v-model="disabledVal" label="O'qish uchun" disabled />
        </div>
      </div>
    </section>

    <!-- ============== CARDS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Cards</h2>

      <div class="ds__group">
        <p class="ds__label">Variants</p>
        <div class="ds__cards-grid">
          <Card variant="filled">
            <template #header>
              <h3 class="card-title">Filled</h3>
              <p class="card-subtitle">Default variant</p>
            </template>
            Eng ko'p ishlatiladigan ko'rinish — sodda, surface'ga moslangan.
          </Card>

          <Card variant="elevated">
            <template #header>
              <h3 class="card-title">Elevated</h3>
              <p class="card-subtitle">Subtle shadow</p>
            </template>
            Soya bilan ko'tarilgan — kontentdan ajralib turadi.
          </Card>

          <Card variant="outlined">
            <template #header>
              <h3 class="card-title">Outlined</h3>
              <p class="card-subtitle">Border only</p>
            </template>
            Soyasiz — chegara chizig'i bilan ajraladi.
          </Card>

          <Card variant="glass">
            <template #header>
              <h3 class="card-title">Glass</h3>
              <p class="card-subtitle">Liquid Glass surface</p>
            </template>
            Shaffof + blur — orqada turgan kontent biroz ko'rinadi.
          </Card>

          <Card variant="tonal">
            <template #header>
              <h3 class="card-title" style="color: inherit">Tonal</h3>
            </template>
            Brand-tinted fon — diqqatni jalb qiladi.
          </Card>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Clickable — product card</p>
        <div class="ds__cards-row">
          <Card variant="elevated" padding="none" clickable @click="sheetBasic = true">
            <template #media>
              <div class="ds__product-media">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  style="color: var(--brand)"
                >
                  <path d="M12 2 C 7 7, 7 13, 12 22 C 17 13, 17 7, 12 2 Z" />
                  <path d="M12 6 v 14" />
                </svg>
              </div>
            </template>
            <div style="padding: 14px">
              <div style="font-weight: 600; color: var(--text); margin-bottom: 4px">
                Tatu Premium
              </div>
              <div style="font-size: 13px; color: var(--text-tertiary); margin-bottom: 10px">
                Sistem fungitsid
              </div>
              <div style="display: flex; justify-content: space-between; align-items: baseline">
                <span style="font-weight: 700; color: var(--text); font-size: 17px"
                  >120 000 so'm</span
                >
                <span class="ds__badge ds__badge--accent" style="padding: 3px 8px; font-size: 10px"
                  >−15%</span
                >
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="none" clickable @click="sheetBasic = true">
            <template #media>
              <div class="ds__product-media ds__product-media--alt">
                <svg
                  width="44"
                  height="44"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  style="color: var(--brand)"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 12h8M12 8v8" />
                </svg>
              </div>
            </template>
            <div style="padding: 14px">
              <div style="font-weight: 600; color: var(--text); margin-bottom: 4px">
                Bayer Confidor
              </div>
              <div style="font-size: 13px; color: var(--text-tertiary); margin-bottom: 10px">
                Insektitsid, 100 ml
              </div>
              <div style="font-weight: 700; color: var(--text); font-size: 17px">85 000 so'm</div>
            </div>
          </Card>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Stat cards</p>
        <div class="ds__cards-row">
          <Card variant="tonal">
            <div style="font-size: 12px; opacity: 0.8; margin-bottom: 6px">Bu oy</div>
            <div style="font-size: 28px; font-weight: 700; line-height: 1">24</div>
            <div style="font-size: 12px; opacity: 0.8; margin-top: 4px">buyurtma</div>
          </Card>

          <Card variant="filled">
            <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px">Faol</div>
            <div style="font-size: 28px; font-weight: 700; color: var(--text); line-height: 1">
              3
            </div>
            <div style="font-size: 12px; color: var(--text-tertiary); margin-top: 4px">
              jarayonda
            </div>
          </Card>

          <Card variant="outlined">
            <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px">Jami</div>
            <div style="font-size: 28px; font-weight: 700; color: var(--text); line-height: 1">
              156
            </div>
            <div style="font-size: 12px; color: var(--text-tertiary); margin-top: 4px">tarix</div>
          </Card>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Info card with action</p>
        <Card variant="filled">
          <template #header>
            <div style="display: flex; gap: 12px; align-items: center">
              <div
                style="
                  width: 40px;
                  height: 40px;
                  border-radius: 12px;
                  background: var(--brand-tint);
                  color: var(--brand);
                  display: grid;
                  place-items: center;
                  flex-shrink: 0;
                "
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
              </div>
              <div>
                <h3 class="card-title">Yangilanish mavjud</h3>
                <p class="card-subtitle">2.4.0 versiyasi tayyor</p>
              </div>
            </div>
          </template>
          <p style="color: var(--text-secondary); line-height: 1.5">
            Yangi: AI kasallik tashxisi, oflayn ro'yxat, va tezroq surat yuklash.
          </p>
          <template #footer>
            <Button size="sm" variant="ghost">Keyinroq</Button>
            <Button size="sm">Yangilash</Button>
          </template>
        </Card>
      </div>
    </section>

    <!-- ============== FORM COMPONENTS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Form components</h2>

      <div class="ds__group">
        <p class="ds__label">Checkbox</p>
        <div class="ds__col" style="gap: 12px">
          <Checkbox v-model="acceptTerms" label="Foydalanish shartlariga roziman" />
          <Checkbox v-model="newsletter" label="Yangiliklar uchun obuna bo'lish" />
          <Checkbox
            v-model="allChecked"
            :indeterminate="partialChecked && !allChecked"
            label="Hammasini tanlash (indeterminate)"
          />
          <Checkbox label="O'chirilgan" disabled />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Radio — yetkazib berish</p>
        <div class="ds__col" style="gap: 8px">
          <Radio
            v-model="delivery"
            value="home"
            name="delivery"
            label="Uyga yetkazish — 25 000 so'm"
          />
          <Radio v-model="delivery" value="pickup" name="delivery" label="O'zim olaman — bepul" />
          <Radio v-model="delivery" value="post" name="delivery" label="Pochta orqali" />
        </div>
        <p style="margin-top: 10px; font-size: 13px; color: var(--text-tertiary)">
          Tanlangan: {{ delivery }}
        </p>
      </div>

      <div class="ds__group">
        <p class="ds__label">Stepper — miqdor</p>
        <div class="ds__row" style="align-items: center; gap: 16px">
          <Stepper v-model="qty1" :min="1" :max="99" />
          <Stepper v-model="qty2" :min="0" :max="50" :step="0.5" :precision="1" unit="kg" />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Select — single &amp; multiple</p>
        <div class="ds__col">
          <Select
            v-model="region"
            :options="regionOpts"
            label="Viloyat"
            placeholder="Viloyat tanlang"
          />
          <Select
            v-model="tagsSelected"
            :options="tagOpts"
            label="Teglar"
            placeholder="Bir nechta tanlash mumkin"
            multiple
          />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Textarea</p>
        <Textarea
          v-model="longText"
          label="Buyurtmaga izoh"
          placeholder="Yetkazib berish bo'yicha qo'shimcha ma'lumot..."
          :maxlength="200"
          show-counter
          :rows="4"
        />
      </div>
    </section>

    <!-- ============== TABS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Tabs / Segmented</h2>

      <div class="ds__group">
        <p class="ds__label">Order status tabs</p>
        <Tabs v-model="tabActive" :items="tabItems" />
        <Card variant="filled" style="margin-top: 14px">
          <div style="color: var(--text-secondary); padding: 12px 0">
            Hozir tanlangan:
            <strong style="color: var(--text)">{{
              tabItems.find((t) => t.value === tabActive)?.label
            }}</strong>
          </div>
        </Card>
      </div>
    </section>

    <!-- ============== UTILITIES (Divider, Spinner, Progress, Alert) ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Utilities</h2>

      <div class="ds__group">
        <p class="ds__label">Divider</p>
        <Card variant="filled" padding="none">
          <div style="padding: 14px 16px; color: var(--text)">Birinchi bo'lim</div>
          <Divider />
          <div style="padding: 14px 16px; color: var(--text)">Ikkinchi bo'lim</div>
          <Divider>Bugun</Divider>
          <div style="padding: 14px 16px; color: var(--text)">Uchinchi bo'lim</div>
        </Card>
      </div>

      <div class="ds__group">
        <p class="ds__label">Spinner</p>
        <div class="ds__row" style="align-items: center; gap: 18px">
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner color="muted" />
          <div style="background: var(--brand); padding: 12px; border-radius: 12px">
            <Spinner color="on-brand" />
          </div>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Progress</p>
        <div class="ds__col" style="gap: 16px">
          <div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                font-size: 13px;
                margin-bottom: 6px;
                color: var(--text-secondary);
              "
            >
              <span>Yuklanmoqda</span>
              <span>{{ progressVal }}%</span>
            </div>
            <Progress :value="progressVal" />
          </div>
          <Progress :value="80" variant="success" />
          <Progress :value="60" variant="warning" />
          <Progress :value="40" variant="danger" />
          <div>
            <p style="font-size: 13px; margin-bottom: 6px; color: var(--text-secondary)">
              Indeterminate
            </p>
            <Progress indeterminate />
          </div>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Alert</p>
        <div class="ds__col" style="gap: 10px">
          <Alert
            tone="info"
            title="Maslahat"
            message="Mahsulot tafsilotlarini batafsil o'qib chiqing."
          />
          <Alert
            tone="success"
            title="Buyurtma yuborildi"
            message="Operator 30 daqiqada bog'lanadi."
          />
          <Alert tone="warning" title="Diqqat" message="Bu mahsulot omborda kam qoldi (5 ta)." />
          <Alert
            tone="danger"
            title="Xatolik"
            message="To'lov amalga oshmadi. Qaytadan urinib ko'ring."
            dismissible
          />
          <Alert tone="brand" message="3 ta yangi mahsulot qo'shildi." dismissible />
        </div>
      </div>
    </section>

    <!-- ============== TOP BAR ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Top bar</h2>
      <div class="ds__group">
        <p class="ds__label">Standard (back + title + action)</p>
        <div class="ds__device-frame">
          <TopBar title="Buyurtmalar" show-back>
            <template #trailing>
              <button class="ds__icon-btn" aria-label="Qidirish">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            </template>
          </TopBar>
          <div class="ds__device-content">Sahifa kontent shu yerda...</div>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Large title</p>
        <div class="ds__device-frame">
          <TopBar title="Mahsulotlar" large>
            <template #trailing>
              <button class="ds__icon-btn" aria-label="Filter">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="7" y1="12" x2="17" y2="12" />
                  <line x1="10" y1="18" x2="14" y2="18" />
                </svg>
              </button>
            </template>
          </TopBar>
          <div class="ds__device-content">
            Katta sarlavha pastda, scrollda pastki bar'ga qisqaradi.
          </div>
        </div>
      </div>
    </section>

    <!-- ============== BOTTOM NAV ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Bottom navigation</h2>
      <div class="ds__group">
        <p class="ds__label">3 tab + center FAB (AI)</p>
        <div class="ds__device-frame ds__device-frame--tall">
          <div class="ds__device-content">
            Hozir tanlangan: <strong>{{ navItems[navIdx].label }}</strong>
          </div>
          <BottomNav v-model="navIdx" :items="navItems" style="position: absolute">
            <template #icon-shop="{ active }">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                :fill="active ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </template>
            <template #icon-ai>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2 L13.8 10.2 L22 12 L13.8 13.8 L12 22 L10.2 13.8 L2 12 L10.2 10.2 Z" />
              </svg>
            </template>
            <template #icon-me="{ active }">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                :fill="active ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 20c1.7-3.1 4.3-4.75 7.5-4.75s5.8 1.65 7.5 4.75" />
              </svg>
            </template>
          </BottomNav>
        </div>
      </div>
    </section>

    <!-- ============== LIST ITEMS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">List items</h2>

      <div class="ds__group">
        <p class="ds__label">Settings list</p>
        <div class="ds__list-container">
          <ListItem title="Profil sozlamalari" subtitle="Ism, telefon, email" trailing-text="">
            <template #leading>
              <div class="ds__li-icon" style="background: var(--brand-tint); color: var(--brand)">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 20c1.7-3.1 4.3-4.75 7.5-4.75s5.8 1.65 7.5 4.75" />
                </svg>
              </div>
            </template>
          </ListItem>
          <ListItem title="Bildirishnomalar" trailing-text="Yoqilgan">
            <template #leading>
              <div
                class="ds__li-icon"
                style="background: rgba(245, 158, 11, 0.14); color: var(--accent)"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10 21a2 2 0 0 0 4 0" />
                </svg>
              </div>
            </template>
          </ListItem>
          <ListItem title="Til" trailing-text="O'zbekcha">
            <template #leading>
              <div
                class="ds__li-icon"
                style="background: rgba(0, 122, 255, 0.12); color: var(--info)"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path
                    d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
                  />
                </svg>
              </div>
            </template>
          </ListItem>
          <ListItem title="Yordam" subtitle="Tez-tez beriladigan savollar" no-border>
            <template #leading>
              <div
                class="ds__li-icon"
                style="background: rgba(120, 120, 128, 0.14); color: var(--text-secondary)"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
            </template>
          </ListItem>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Order list (card variant)</p>
        <div>
          <ListItem variant="card" title="Buyurtma #1042" subtitle="3 mahsulot • 245 000 so'm">
            <template #leading>
              <Avatar name="T A" size="md" />
            </template>
            <template #trailing>
              <Chip variant="tonal" size="sm" selected>Faol</Chip>
            </template>
          </ListItem>
          <ListItem variant="card" title="Buyurtma #1041" subtitle="1 mahsulot • 85 000 so'm">
            <template #leading>
              <Avatar name="B I" size="md" />
            </template>
            <template #trailing>
              <Chip variant="filled" size="sm">Tugagan</Chip>
            </template>
          </ListItem>
        </div>
      </div>
    </section>

    <!-- ============== CHIPS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Chips</h2>

      <div class="ds__group">
        <p class="ds__label">Variants</p>
        <div class="ds__row">
          <Chip variant="filled">Filled</Chip>
          <Chip variant="tonal">Tonal</Chip>
          <Chip variant="outlined">Outlined</Chip>
          <Chip variant="ghost">Ghost</Chip>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Filter chips (selectable)</p>
        <div class="ds__row">
          <Chip
            v-for="f in filterOpts"
            :key="f"
            :selected="filters.includes(f)"
            selectable
            variant="outlined"
            @click="toggleFilter(f)"
          >
            {{ f }}
          </Chip>
        </div>
        <p style="margin-top: 10px; font-size: 13px; color: var(--text-tertiary)">
          Tanlangan: {{ filters.length ? filters.join(', ') : '— hech narsa' }}
        </p>
      </div>

      <div class="ds__group">
        <p class="ds__label">Sizes + removable</p>
        <div class="ds__row">
          <Chip size="sm" removable>Small tag</Chip>
          <Chip size="md" removable>Medium tag</Chip>
          <Chip variant="tonal" removable>Brand tag</Chip>
        </div>
      </div>
    </section>

    <!-- ============== AVATAR & BADGE ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Avatar &amp; badge</h2>

      <div class="ds__group">
        <p class="ds__label">Avatar sizes &amp; types</p>
        <div class="ds__row" style="align-items: center">
          <Avatar size="xs" name="I A" />
          <Avatar size="sm" name="Ibrohim Ahmedov" />
          <Avatar size="md" name="Begzod Karimov" />
          <Avatar size="lg" name="Tursun Aliyev" />
          <Avatar size="xl" name="Muhammad Sharipov" />
          <Avatar size="md" />
          <Avatar size="md" shape="square" name="J X" />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Status + ring</p>
        <div class="ds__row" style="align-items: center">
          <Avatar size="lg" name="Online" status="online" />
          <Avatar size="lg" name="Away" status="away" />
          <Avatar size="lg" name="Offline" status="offline" />
          <Avatar size="lg" name="Faol" ring />
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Badge — standalone</p>
        <div class="ds__row" style="align-items: center">
          <Badge :value="3" variant="brand" />
          <Badge :value="12" variant="danger" />
          <Badge :value="156" variant="warning" />
          <Badge :value="999" :max="99" variant="success" />
          <Badge variant="info">YANGI</Badge>
          <Badge variant="neutral" size="lg">Tugagan</Badge>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Badge — floating (notification)</p>
        <div class="ds__row" style="align-items: center; gap: 16px">
          <div style="position: relative; display: inline-block">
            <button class="ds__icon-btn">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10 21a2 2 0 0 0 4 0" />
              </svg>
            </button>
            <Badge :value="5" floating />
          </div>
          <div style="position: relative; display: inline-block">
            <button class="ds__icon-btn">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="m1 1 4 0 2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
              </svg>
            </button>
            <Badge :value="0" show-zero floating variant="brand" />
          </div>
          <div style="position: relative; display: inline-block">
            <Avatar size="lg" name="Ibrohim" />
            <Badge dot floating variant="success" />
          </div>
        </div>
      </div>
    </section>

    <!-- ============== SKELETON ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Skeleton (loading)</h2>

      <div class="ds__group">
        <p class="ds__label">Profile loading state</p>
        <Card variant="filled">
          <div style="display: flex; gap: 14px; align-items: center">
            <Skeleton variant="circle" width="56" height="56" />
            <div style="flex: 1">
              <Skeleton variant="text" height="14" width="60%" />
              <div style="margin-top: 8px">
                <Skeleton variant="text" height="12" width="40%" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div class="ds__group">
        <p class="ds__label">Product card loading</p>
        <div class="ds__cards-row">
          <Card v-for="i in 2" :key="i" variant="elevated" padding="none">
            <Skeleton variant="rect" height="120" />
            <div style="padding: 12px">
              <Skeleton variant="text" height="14" width="80%" />
              <div style="margin-top: 6px">
                <Skeleton variant="text" height="12" width="50%" />
              </div>
              <div style="margin-top: 12px">
                <Skeleton variant="text" height="16" width="60%" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>

    <!-- ============== EMPTY STATE ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Empty state</h2>

      <div class="ds__group">
        <p class="ds__label">Empty cart</p>
        <Card variant="outlined" padding="none">
          <EmptyState
            title="Savat bo'sh"
            message="Mahsulotlar qo'shing — ulardan keyin buyurtma berasiz."
          >
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="m1 1 4 0 2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
              </svg>
            </template>
            <template #actions>
              <Button>Mahsulotlarga o'tish</Button>
            </template>
          </EmptyState>
        </Card>
      </div>

      <div class="ds__group">
        <p class="ds__label">No orders (neutral)</p>
        <Card variant="outlined" padding="none">
          <EmptyState
            title="Buyurtmalar yo'q"
            message="Birinchi buyurtmangizdan keyin bu yerda ko'rinadi."
            tone="neutral"
            size="sm"
          >
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </template>
          </EmptyState>
        </Card>
      </div>
    </section>

    <!-- ============== SHEETS & DIALOGS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Sheets &amp; dialogs</h2>

      <div class="ds__group">
        <p class="ds__label">Bottom sheet</p>
        <div class="ds__row">
          <Button variant="secondary" @click="sheetBasic = true">Oddiy sheet</Button>
          <Button variant="secondary" @click="sheetForm = true">Forma bilan</Button>
          <Button variant="secondary" @click="sheetFull = true">To'liq balandlik</Button>
        </div>
      </div>

      <div class="ds__group">
        <p class="ds__label">Dialog</p>
        <div class="ds__row">
          <Button variant="secondary" @click="dlgConfirm = true">Tasdiqlash</Button>
          <Button variant="secondary" @click="dlgDanger = true">Xavfli amal</Button>
          <Button variant="secondary" @click="dlgSuccess = true">Muvaffaqiyat</Button>
          <Button variant="secondary" @click="dlgStacked = true">Stacked actions</Button>
        </div>
      </div>
    </section>

    <!-- ============== COLOR TOKENS ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Color tokens</h2>
      <div class="ds__swatches">
        <div v-for="s in swatches" :key="s.name" class="ds__swatch">
          <div class="ds__swatch-color" :style="{ background: `var(${s.var})` }" />
          <div class="ds__swatch-meta">
            <div class="ds__swatch-name">{{ s.name }}</div>
            <code class="ds__swatch-var">{{ s.var }}</code>
          </div>
        </div>
      </div>
    </section>

    <!-- ============== SHEET / DIALOG INSTANCES ============== -->
    <Sheet v-model="sheetBasic" title="Mahsulot tafsilotlari" subtitle="Qisqacha ma'lumot">
      <p style="color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px">
        Bu oddiy bottom sheet — qulflanmagan kontent, oson yopiladi (backdrop yoki swipe down).
      </p>
      <p style="color: var(--text-secondary); line-height: 1.5">
        Iste'mol normasi: 1-2 ml/litr suvga. Maydonga purkash uchun ertalab yoki kechqurun yoqib
        qo'ying.
      </p>
    </Sheet>

    <Sheet v-model="sheetForm" title="Buyurtma qo'shish" subtitle="Miqdorni va izohni kiriting">
      <div style="display: flex; flex-direction: column; gap: 14px; padding: 4px 0">
        <Input v-model="formQty" label="Miqdor" placeholder="0.00" inputmode="decimal">
          <template #trailing>
            <span style="color: var(--text-tertiary); font-size: 14px; font-weight: 500">kg</span>
          </template>
        </Input>
        <Input
          v-model="formNote"
          label="Izoh (ixtiyoriy)"
          placeholder="Masalan: dalaga yetkazib bering"
        />
      </div>
      <template #footer>
        <Button block @click="sheetForm = false">Tasdiqlash</Button>
        <Button block variant="ghost" @click="sheetForm = false">Bekor qilish</Button>
      </template>
    </Sheet>

    <Sheet v-model="sheetFull" title="To'liq sahifa" full-height>
      <div
        v-for="i in 20"
        :key="i"
        style="padding: 14px; border-bottom: 0.5px solid var(--separator); color: var(--text)"
      >
        Element #{{ i }} — uzun ro'yxat namunasi, scrollni sinash uchun
      </div>
    </Sheet>

    <Dialog
      v-model="dlgConfirm"
      title="Saqlashni xohlaysizmi?"
      message="O'zgartirishlar joriy seansda saqlanadi."
      cancel-text="Bekor"
      confirm-text="Saqlash"
    />

    <Dialog
      v-model="dlgDanger"
      variant="danger"
      icon
      title="Buyurtmani bekor qilasizmi?"
      message="Bu amalni qaytarib bo'lmaydi. Buyurtma to'liq o'chiriladi."
      cancel-text="Yo'q"
      confirm-text="Ha, bekor qil"
    />

    <Dialog
      v-model="dlgSuccess"
      variant="success"
      icon
      title="Buyurtma qabul qilindi"
      message="Operator tez orada siz bilan bog'lanadi."
      confirm-text="Tushunarli"
    />

    <Dialog
      v-model="dlgStacked"
      title="Yetkazib berish manzili"
      message="Buyurtma qayerga yetkazilsin?"
      stacked-actions
    >
      <template #actions>
        <button class="dlg-stacked-btn" @click="dlgStacked = false">Hozirgi joylashuv</button>
        <button class="dlg-stacked-btn" @click="dlgStacked = false">Boshqa manzil</button>
        <button class="dlg-stacked-btn dlg-stacked-btn--cancel" @click="dlgStacked = false">
          Bekor qilish
        </button>
      </template>
    </Dialog>

    <!-- ============== TYPOGRAPHY ============== -->
    <section class="ds__section">
      <h2 class="ds__h2">Typography</h2>
      <div class="ds__type" v-for="t in typeScale" :key="t.name">
        <span class="ds__type-meta">{{ t.name }}</span>
        <span class="ds__type-sample" :style="{ font: `var(${t.var})` }"> Ifoda Agro Kimyo </span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { Input } from '@/components/ui/Input'
import { Sheet } from '@/components/ui/Sheet'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import { TopBar } from '@/components/ui/TopBar'
import { BottomNav } from '@/components/ui/BottomNav'
import { ListItem } from '@/components/ui/ListItem'
import { Chip } from '@/components/ui/Chip'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Checkbox } from '@/components/ui/Checkbox'
import { Radio } from '@/components/ui/Radio'
import { Stepper } from '@/components/ui/Stepper'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Tabs } from '@/components/ui/Tabs'
import { Divider } from '@/components/ui/Divider'
import { Spinner } from '@/components/ui/Spinner'
import { Progress } from '@/components/ui/Progress'
import { Alert } from '@/components/ui/Alert'
import { useTheme } from '@/composables/useTheme'

const platform = __IFODA_PLATFORM__
const theme = useTheme()
const isDark = computed({
  get: () => theme.resolved.value === 'dark',
  set: (v: boolean) => theme.setMode(v ? 'dark' : 'light'),
})

const loading = ref(false)
function toggleLoading() {
  loading.value = true
  setTimeout(() => (loading.value = false), 1600)
}

// Input demo state
const name = ref('')
const phone = ref('+998 ')
const email = ref('')
const password = ref('')
const search = ref('')
const errorVal = ref('test@')
const disabledVal = ref("O'qib bo'lmaydigan qiymat")
const filledOutlined = ref('')

// Sheet / Dialog demo
const sheetBasic = ref(false)
const sheetFull = ref(false)
const sheetForm = ref(false)
const formQty = ref('')
const formNote = ref('')

const dlgConfirm = ref(false)
const dlgDanger = ref(false)
const dlgSuccess = ref(false)
const dlgStacked = ref(false)

// Chip filters
const filters = ref<string[]>(['Yangi'])
const filterOpts = ['Yangi', 'Mashhur', 'Chegirmali', 'Sotuvda']
function toggleFilter(f: string) {
  const i = filters.value.indexOf(f)
  if (i >= 0) filters.value.splice(i, 1)
  else filters.value.push(f)
}

// BottomNav demo
const navIdx = ref(0)
const navItems = [
  { key: 'shop', label: 'Mahsulot' },
  { key: 'ai', label: 'AI', fab: true },
  { key: 'me', label: 'Hisob' },
]

// Form components
const acceptTerms = ref(false)
const newsletter = ref(true)
const allChecked = ref(false)
const partialChecked = ref(true)
const delivery = ref<string>('home')
const payment = ref<string>('cash')
const qty1 = ref(1)
const qty2 = ref(2.5)
const region = ref<string | null>(null)
const tagsSelected = ref<string[]>([])
const longText = ref('')

const regionOpts = [
  { label: 'Toshkent', value: 'tashkent' },
  { label: 'Samarqand', value: 'samarkand' },
  { label: 'Buxoro', value: 'bukhara' },
  { label: 'Andijon', value: 'andijan' },
  { label: "Farg'ona", value: 'fergana' },
  { label: 'Namangan', value: 'namangan' },
]
const tagOpts = [
  { label: 'Organik', value: 'organic' },
  { label: 'Tezkor', value: 'fast' },
  { label: 'Sistem', value: 'system' },
  { label: 'Insektitsid', value: 'insect' },
  { label: 'Fungitsid', value: 'fungi' },
]

// Tabs
const tabActive = ref<string>('active')
const tabItems = [
  { label: 'Faol', value: 'active' },
  { label: "Yo'lda", value: 'shipping' },
  { label: 'Tugagan', value: 'done' },
]

// Progress
const progressVal = ref(38)

const swatches = [
  { name: 'Background', var: '--bg' },
  { name: 'Surface', var: '--surface' },
  { name: 'Brand', var: '--brand' },
  { name: 'Brand tint', var: '--brand-tint' },
  { name: 'Brand soft', var: '--brand-soft' },
  { name: 'Accent', var: '--accent' },
  { name: 'Accent soft', var: '--accent-soft' },
  { name: 'Text', var: '--text' },
  { name: 'Text secondary', var: '--text-secondary' },
  { name: 'Separator', var: '--separator' },
  { name: 'Danger', var: '--danger' },
  { name: 'Success', var: '--success' },
]

const typeScale =
  platform === 'ios'
    ? [
        { name: 'Large title', var: '--text-largetitle' },
        { name: 'Title 1', var: '--text-title1' },
        { name: 'Title 2', var: '--text-title2' },
        { name: 'Headline', var: '--text-headline' },
        { name: 'Body', var: '--text-body' },
        { name: 'Footnote', var: '--text-footnote' },
      ]
    : [
        { name: 'Display sm', var: '--text-display-sm' },
        { name: 'Headline md', var: '--text-headline-md' },
        { name: 'Title lg', var: '--text-title-lg' },
        { name: 'Title md', var: '--text-title-md' },
        { name: 'Body lg', var: '--text-body-lg' },
        { name: 'Label md', var: '--text-label-md' },
      ]
</script>

<style scoped>
.ds {
  min-height: 100vh;
  padding: calc(var(--safe-top) + 24px) 20px calc(var(--safe-bottom) + 48px);
  background: var(--bg);
  color: var(--text);
}

.ds__header {
  margin-bottom: 32px;
}
.ds__header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
}
.ds__theme-toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 6px 6px 12px;
  background: var(--surface, var(--bg-elevated));
  border-radius: var(--radius-pill);
  border: 0.5px solid var(--separator);
}
.ds__theme-icon {
  width: 18px;
  height: 18px;
  color: var(--text-secondary);
}
.ds__platform {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: var(--brand-tint);
  color: var(--brand);
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;
}
.ds__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--brand);
}
.ds__title {
  font: var(--text-title1, var(--text-headline-lg));
  margin: 0 0 6px;
  letter-spacing: -0.02em;
}
.ds__subtitle {
  color: var(--text-tertiary);
  font-size: 15px;
  line-height: 1.45;
}

.ds__section {
  margin-bottom: 36px;
}
.ds__h2 {
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-tertiary);
  margin-bottom: 14px;
}

.ds__group {
  margin-bottom: 20px;
}
.ds__label {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}
.ds__row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.ds__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Swatches */
.ds__swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}
.ds__swatch {
  background: var(--surface-container-low, var(--bg-elevated));
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 0.5px solid var(--separator);
}
.ds__swatch-color {
  height: 56px;
  border-bottom: 0.5px solid var(--separator);
}
.ds__swatch-meta {
  padding: 8px 10px;
}
.ds__swatch-name {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 2px;
}
.ds__swatch-var {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-tertiary);
}

/* Accent showcase */
.ds__badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  background: var(--brand-tint);
  color: var(--brand);
}
.ds__badge--accent {
  background: linear-gradient(135deg, var(--accent-soft), var(--accent));
  color: #3d1f00;
  box-shadow: 0 2px 8px -2px var(--accent);
}
.ds__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
  background: var(--brand-tint);
  color: var(--brand);
}
.ds__chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-tint-strong);
  animation: ds-pulse 1.8s ease-in-out infinite;
}
@keyframes ds-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 var(--brand-tint-strong);
  }
  50% {
    box-shadow: 0 0 0 5px transparent;
  }
}

.ds__accent-card {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  background:
    linear-gradient(135deg, rgba(251, 191, 36, 0.12), rgba(245, 158, 11, 0.04)), var(--bg-elevated);
  border: 0.5px solid rgba(245, 158, 11, 0.25);
}
.ds__accent-card-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--accent-soft), var(--accent));
  color: #3d1f00;
}
.ds__accent-card-title {
  font-weight: 600;
  font-size: 15px;
  color: var(--text);
  margin-bottom: 2px;
}
.ds__accent-card-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

/* Device frame for TopBar / BottomNav previews */
.ds__device-frame {
  position: relative;
  background: var(--bg);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 0.5px solid var(--separator);
  isolation: isolate;
}
.ds__device-frame--tall {
  min-height: 200px;
  padding-bottom: 80px;
}
.ds__device-content {
  padding: 20px;
  color: var(--text-secondary);
  font-size: 14px;
}
.ds__icon-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: transparent;
  border: none;
  color: var(--text);
  border-radius: 50%;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ds__icon-btn:hover {
  background: var(--surface-container-high);
}

/* List container */
.ds__list-container {
  background: var(--bg-elevated);
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 0.5px solid var(--separator);
}
.ds__li-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

/* Card grids */
.ds__cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
}
.ds__cards-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}

.ds__product-media {
  aspect-ratio: 4 / 3;
  background: linear-gradient(
    135deg,
    var(--brand-tint),
    var(--surface-container-low, var(--bg-elevated))
  );
  display: grid;
  place-items: center;
}
.ds__product-media--alt {
  background: linear-gradient(135deg, var(--brand-tint-strong), var(--brand-tint));
}

/* Stacked dialog buttons (slotted into Dialog component) */
.dlg-stacked-btn {
  width: 100%;
  background: transparent;
  border: none;
  border-top: 0.5px solid var(--separator);
  padding: 14px 12px;
  font-size: 17px;
  color: var(--brand);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font-weight: 600;
}
.dlg-stacked-btn:first-child {
  border-top: 0.5px solid var(--separator);
}
.dlg-stacked-btn:active {
  background: var(--brand-tint);
}
.dlg-stacked-btn--cancel {
  color: var(--text-secondary);
  font-weight: 400;
}

/* Typography */
.ds__type {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 0.5px solid var(--separator);
}
.ds__type-meta {
  flex-shrink: 0;
  width: 110px;
  font-size: 12px;
  color: var(--text-tertiary);
}
.ds__type-sample {
  color: var(--text);
}
</style>
