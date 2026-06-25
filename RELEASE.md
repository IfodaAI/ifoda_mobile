# Ifoda Mobile — Android Release Qo'llanmasi

Bu fayl ifoda-mobile (Vue 3 + Capacitor 8) Android ilovasini Google Play Console'ga
yuklash uchun zarur qadamlarni bayon qiladi.

---

## 0. Bir martalik tayyorgarlik (faqat birinchi marta)

### 0.1. JDK 17 va Android SDK
Android Studio Hedgehog+ o'rnatilgan bo'lsa hammasi bor. Aks holda:
- JDK 17 (Temurin yoki Oracle)
- Android SDK Platform 35 (yoki yangiroq), Build Tools 35.x

### 0.2. Release keystore yaratish (faqat BIR MARTA)

> ⚠️ Bu `.jks` faylni **YO'QOTMASLIK SHART**. Yo'qolsa, Play Store'ga shu app'ni
> qayta yangilab bo'lmaydi (yangi `appId` bilan yangi app sifatida yuklash kerak).
>
> Bir nusxasi xavfsiz joyga (LastPass, 1Password, fizik USB) zaxiralansin.

```bash
keytool -genkey -v \
  -keystore android/ifoda-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias ifoda
```

Sizdan parol so'raydi. **Eslab qolingiz va xavfsiz joyga yozib qo'ying**:
- Keystore password: __________
- Key alias password: __________ (odatda bir xil)

So'ralgan ma'lumotlar uchun namuna:
- First/Last Name: `Ifoda AI`
- Organizational Unit: `Mobile`
- Organization: `Ifoda Bio-Markt`
- City: `Toshkent`
- State: `Toshkent`
- Country code: `UZ`

### 0.3. `android/keystore.properties` faylini yaratish

`android/keystore.properties.example` ni nusxalab `android/keystore.properties`
deb nomlang va parollar bilan to'ldiring:

```properties
storeFile=ifoda-release.jks
storePassword=YOUR_KEYSTORE_PASSWORD
keyAlias=ifoda
keyPassword=YOUR_KEY_PASSWORD
```

> Bu fayl `.gitignore` da — git'ga tushmaydi.

---

## 1. Har release oldidan

### 1.1. Versiyani oshirish (`android/app/build.gradle`)
```gradle
versionCode 2        // har release'da +1 (Play Market shart qiladi)
versionName "1.0.1"  // semver: major.minor.patch
```

### 1.2. Web build
```bash
bun run build              # Vite production build → dist/
```

### 1.3. Capacitor sync
> ⚠️ `CAP_LIVE_RELOAD` env BERILMAYDI — aks holda Vite serverga ulanishga uringani uchun release oq ekran bo'ladi.
```bash
npx cap sync android
```

### 1.4. Release AAB build
```bash
cd android
./gradlew bundleRelease    # Windows: .\gradlew.bat bundleRelease
```

Natija: `android/app/build/outputs/bundle/release/app-release.aab`

### 1.5. Lokal verify (ixtiyoriy)
APK yasab telefonda sinab ko'rish:
```bash
cd android
./gradlew assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk
```

---

## 2. Play Console'ga yuklash

### 2.1. Listing materiallari (bir marta)
- **App title** (max 50): `Ifoda — agro maslahat`
- **Short description** (max 80): qisqa bir gap
- **Full description** (max 4000): featurelar, agro vazifalar
- **App icon** 512×512 PNG (alpha kanalsiz)
- **Feature graphic** 1024×500 PNG/JPG
- **Screenshots**: 2-8 ta, 1080×1920 atrofida (telefon 16:9 yoki 9:16)
- **Privacy Policy URL** (majburiy) — kompaniya saytida `/privacy` sahifasi
- **Content rating** anketasi
- **Data safety** form (qaysi ma'lumot yig'iladi, qayerga yuboriladi)
- **Target audience**: 18+

### 2.2. Release tracks
1. **Internal testing** — birinchi yuklash, ichki QA team uchun (10 daqiqada faollashadi)
2. **Closed testing** — kichik beta guruh
3. **Production** — hammaga

Har bir track'ga AAB upload + release notes (uz/ru) yozish.

### 2.3. Birinchi review
Google manual review 1-7 kun. Rad etilsa sabab ko'rsatadi (odatda Privacy Policy
yoki Data safety form bilan bog'liq).

---

## 3. Yangilash (keyingi versiyalar)

1. `versionCode++` va `versionName` yangilash (1.0.0 → 1.0.1)
2. `bun run build` → `npx cap sync android` → `./gradlew bundleRelease`
3. Play Console → Production track → "Create new release" → AAB upload → release notes → Submit
4. Avtomatik review (odatda 1-2 soat)

---

## Tez-tez uchraydigan muammolar

| Muammo | Sabab | Yechim |
|---|---|---|
| Release APK oq ekran | `capacitor.config.ts` da `server.url` qolib ketgan | `CAP_LIVE_RELOAD` BERMAY `npx cap sync` qiling |
| "Upload failed: versionCode already used" | Eski versionCode bilan upload | `build.gradle` da `versionCode++` |
| "Signed with debug certificate" | `keystore.properties` topilmadi yoki noto'g'ri | `android/keystore.properties` mavjudligini va parollar to'g'riligini tekshiring |
| "App is using INTERNET permission without HTTPS" | Manifest'da `usesCleartextTraffic="true"` | Allaqachon fix'landi — `network_security_config.xml` faqat dev host'larga ruxsat beradi |

---

## Foydali linklar

- Play Console: https://play.google.com/console/u/3/developers/6657578110166323981/app-list (Ifoda hisobi)
- Capacitor Android docs: https://capacitorjs.com/docs/android
- Play upload guidelines: https://support.google.com/googleplay/android-developer/answer/9859152
