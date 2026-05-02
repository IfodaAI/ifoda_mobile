# IfodaAI — Backend AI Features Specification

> **Bu faylni o'qib, quyidagi endpointlarni implement qiling.**
> Frontend (Vue 3 + Capacitor) allaqachon tayyor — faqat backend kerak.

---

## Mavjud arxitektura (reference)

```
Django REST Framework backend
JWT Bearer auth (Authorization: Bearer <token>)
Mavjud endpointlar:
  GET/POST  /api/rooms/my/
  GET/POST  /api/messages/
  POST      /api/rooms/{id}/mark-read/

WebSocket: ws://... — real-time streaming (stream: bool, chunk: str)
Message model fields:
  content_type: 'TEXT' | 'IMAGE' | 'PRODUCT'
  role:         'QUESTION' | 'ANSWER'
  diseases, diseases_info, products  ← allaqachon bor
```

---

## 1. Dozalash Kalkulyatori

**Maqsad:** Fermer maydon o'lchamini va ekin turini yuboradi — AI qaysi mahsulotdan qancha olish kerakligini hisoblaydi va to'g'ridan savatchaga qo'shish imkonini beradi.

### Endpoint

```
POST /api/ai/dosage/
Authorization: Bearer <token>
Content-Type: application/json
```

### Request

```json
{
  "crop": "bug'doy",
  "area_value": 30,
  "area_unit": "sotka",
  "problem": "zang kasalligi",
  "product_ids": ["uuid1", "uuid2"]
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `crop` | string | yes | Ekin turi (bug'doy, pomidor, gilos, ...) |
| `area_value` | number | yes | Maydon miqdori |
| `area_unit` | string | yes | `"sotka"` \| `"gektar"` \| `"m2"` \| `"dona"` (daraxt soni) |
| `problem` | string | no | Kasallik/maqsad (o'g'itlash, himoya, ...) |
| `product_ids` | string[] | no | Hisoblash uchun aniq mahsulotlar (bo'sh bo'lsa AI o'zi tavsiya qiladi) |

### Response

```json
{
  "summary": "30 sotka bug'doy uchun zang kasalligiga qarshi tavsiya",
  "items": [
    {
      "product_id": "uuid1",
      "product_name": "Tilt 250 EC",
      "sku_id": "sku-uuid",
      "sku_label": "250ml",
      "qty_needed": 3,
      "unit": "dona",
      "dose_explanation": "0.5 ml/l × 200 l/ga × 0.3 ga = 30 ml → 3 ta 250ml shisha",
      "price_per_unit": 45000,
      "total_price": 135000
    }
  ],
  "total_price": 135000,
  "note": "Namlik 60%+ bo'lganda ertalab purkash tavsiya etiladi."
}
```

### AI Prompt Template (backend da ishlatish uchun)

```
Sen IfodaAI agrokimyo mutaxassisisisan. Foydalanuvchi quyidagi ma'lumotni yubordi:
- Ekin: {crop}
- Maydon: {area_value} {area_unit}
- Muammo/maqsad: {problem}
- Ko'rib chiqilayotgan mahsulotlar: {product_names_and_specs}

Har bir mahsulot uchun mahsulot spesifikatsiyasida ko'rsatilgan dozaga asoslanib hisoblang:
1. Kerakli miqdor (aniq hisob-kitob bilan)
2. Qaysi SKU (hajm) qulayroq
3. Nechtasi kerak
4. Umumiy narx

Javobni JSON formatda qaytar. Faqat JSON, boshqa hech narsa.
```

### Implementation notes

- Mahsulot dozasi `product.description` yoki alohida `dose_rate` maydonidan olinadi
- Agar `product_ids` bo'sh bo'lsa — AI catalog dan `crop` + `problem` ga mos mahsulotlarni o'zi tanlaydi
- `area_unit: "dona"` — daraxt/tup soni (meva bog'lari uchun)
- Natijaga `room_id` qo'shib, frontend ChatView ga o'tib natijani ko'rsatishi mumkin

---

## 2. Mahsulot Moslik Tekshiruvi (Tank Mix)

**Maqsad:** Savatchada 2+ kimyoviy mahsulot bo'lsa — ularni birga aralashtirib purkash xavfsizmi?

### Endpoint

```
POST /api/ai/compatibility/
Authorization: Bearer <token>
Content-Type: application/json
```

### Request

```json
{
  "product_ids": ["uuid1", "uuid2", "uuid3"]
}
```

### Response

```json
{
  "compatible": false,
  "risk_level": "high",
  "pairs": [
    {
      "product_a": "Tilt 250 EC",
      "product_b": "Reglone",
      "compatible": false,
      "reason": "Triazol + desikant aralashmasi fitotoksik ta'sir ko'rsatishi mumkin"
    },
    {
      "product_a": "Tilt 250 EC",
      "product_b": "NPK 16-16-16",
      "compatible": true,
      "reason": null
    }
  ],
  "recommendation": "Tilt va Reglonni alohida kunlarda ishlating."
}
```

| `risk_level` | Description |
|---|---|
| `"safe"` | Hammasi mos |
| `"caution"` | Ehtiyot bo'lish kerak |
| `"high"` | Aralashtirilmasin |

### Implementation notes

- Kimyoviy moslik ma'lumotlar bazasi kerak (active ingredient asosida)
- Minimal yondashuv: mahsulot `active_ingredient` maydonlari + AI prompt
- Frontend: savat ekranida avtomatik tekshirish (cart o'zgarganda)

---

## 3. Agro Kalendar

**Maqsad:** Ekin turi + ekish sanasi → butun mavsum uchun nima qilish kerakligini haftalik jadval ko'rinishida beradi.

### Endpoint

```
POST /api/ai/crop-calendar/
Authorization: Bearer <token>
Content-Type: application/json
```

### Request

```json
{
  "crop": "pomidor",
  "variety": "Hybrid F1",
  "sow_date": "2026-03-15",
  "region": "Toshkent",
  "area_value": 10,
  "area_unit": "sotka"
}
```

### Response

```json
{
  "crop": "pomidor",
  "season_start": "2026-03-15",
  "season_end": "2026-09-30",
  "stages": [
    {
      "stage": "Ko'chat o'stirish",
      "week_from_sow": 0,
      "week_to_sow": 6,
      "date_from": "2026-03-15",
      "date_to": "2026-04-26",
      "actions": [
        {
          "action": "Tuproqni dezinfeksiya",
          "type": "treatment",
          "product_category": "Dezinfektant",
          "product_id": null,
          "note": "Ekilishdan 2 hafta oldin"
        },
        {
          "action": "Azotli o'g'it berish",
          "type": "fertilizer",
          "product_category": "O'g'it > Azot",
          "product_id": "uuid-if-known",
          "note": "2 haftada bir marta"
        }
      ]
    }
  ]
}
```

### Implementation notes

- `product_id` — agar katalogda mos mahsulot topilsa to'ldiriladi (fuzzy match by category)
- Frontend: har bir action yonida "Savatga qo'sh" tugmasi
- Keyinchalik: push notification trigger qilib, vaqti kelganda eslatma yuborish

---

## 4. Kunlik AI Maslahat (Home Screen Card)

**Maqsad:** Foydalanuvchining hududi + ob-havo asosida har kuni bir qisqa amaliy maslahat.

### Endpoint

```
GET /api/ai/daily-tip/
Authorization: Bearer <token>
```

Query params (ixtiyoriy — backend user profilidan ham olishi mumkin):
```
?region=Toshkent&temp_c=28&weather_code=0
```

### Response

```json
{
  "tip": "Bugun +28°, shamolsiz — kimyoviy purkash uchun ideal. Ertalab soat 7-9 orasida bajaring.",
  "tip_type": "spraying",
  "icon": "sun",
  "products": ["uuid1"],
  "date": "2026-05-02"
}
```

| `tip_type` | Description |
|---|---|
| `"spraying"` | Purkash vaqti |
| `"irrigation"` | Sug'orish |
| `"fertilizer"` | O'g'it berish |
| `"warning"` | Xavf ogohlantirishi |
| `"general"` | Umumiy maslahat |

### Implementation notes

- Kuniga 1 marta cache qilish (user + sana key bo'yicha)
- Ob-havo ma'lumoti: backend o'zi olishi yoki frontend yuborishi mumkin
- `products` — maslahatga aloqador mahsulotlar (frontend "Mahsulotni ko'rish" tugmasi ko'rsatadi)

---

## 5. Ob-havo Asosida Push Notification (Cron)

**Maqsad:** Yomg'ir, sovuq yoki kuchli shamol kutilsa — fermerga ogohlantirish push yuborish.

### Cron job (kuniga 2 marta: 6:00 va 18:00)

```python
# Pseudo-code
for user in active_users_with_push_token():
    forecast = get_weather_forecast(user.region, hours=24)
    
    if forecast.rain_probability > 70:
        send_push(user, "Ertaga yomg'ir kutilmoqda — kimyoviy purkashni kechiktiring")
    
    if forecast.wind_speed > 5:  # m/s
        send_push(user, "Kuchli shamol — bugun purkash samarali bo'lmaydi")
    
    if forecast.temp_min < 5:
        send_push(user, "Tungi sovuq kutilmoqda — issiqlik sevuvchi ekinlarni himoya qiling")
```

### Push token saqlash

```
POST /api/push-tokens/
Authorization: Bearer <token>
Content-Type: application/json

{ "token": "ExponentPushToken[xxx]", "platform": "ios" | "android" }
```

### Implementation notes

- Capacitor Push Notifications plugin allaqachon iOS da ishlaydi
- Frontend: `onMounted` da token registratsiya qiladi
- Expo Push Service yoki Firebase FCM ishlatish mumkin

---

## 6. Chat Pre-fill (Frontend only — backend o'zgarishi YO'Q)

Quyidagi feature lar **faqat frontend** da qilinadi — mavjud `/api/messages/` endpoint ishlatiladi:

### 6a. Mahsulot detail → "AI dan so'rash"

```typescript
// ProductDetailView.vue
function askAiAboutProduct() {
  chatStore.setDraftMessage(`"${product.value.name}" haqida batafsil ma'lumot bering: ...`)
  router.push('/chat')
}
```

### 6b. Savat → "Savatni tahlil qil"

```typescript
// BasketView.vue
function analyzeBasket() {
  const names = cartItems.map(i => i.productName).join(', ')
  chatStore.setDraftMessage(`Mening savatimda: ${names}. Bular bir-biriga mos keladimi? ...`)
  router.push('/chat')
}
```

### 6c. Buyurtma yakunlangach → "Ishlatish ko'rsatmasi"

```typescript
// OrderDetailView.vue
function getUsageInstructions() {
  const names = order.items.map(i => i.name).join(', ')
  chatStore.setDraftMessage(`${names} — ularni to'g'ri ishlatish tartibi va dozasi haqida aytib bering.`)
  router.push('/chat')
}
```

> **Chat store ga `draftMessage` state qo'shish kerak** — MessageInput da `onMounted` da avtomatik to'ldiriladi.

---

## Priority va Tartib

| # | Feature | Backend murakkabligi | Frontend | Foyda |
|---|---|---|---|---|
| 1 | **Dozalash kalkulyatori** | O'rta (AI prompt + math) | Tayyor bo'ladi | ⭐⭐⭐⭐⭐ |
| 2 | **Chat pre-fill** (6a/6b/6c) | **Yo'q** | Kichik | ⭐⭐⭐⭐ |
| 3 | **Kunlik maslahat** | Kichik (AI prompt + cache) | Tayyor bo'ladi | ⭐⭐⭐⭐ |
| 4 | **Moslik tekshiruvi** | O'rta (active ingredient DB) | Kichik | ⭐⭐⭐⭐ |
| 5 | **Agro kalendar** | O'rta-katta | O'rta | ⭐⭐⭐ |
| 6 | **Push notifications** | Katta (infra) | Kichik | ⭐⭐⭐ |

**Tavsiya etilgan boshlash tartibi:** 2 → 3 → 1 → 4 → 5 → 6

---

## Umumiy Qoidalar

```
Auth:      Barcha endpoint larda JWT Bearer majburiy
Errors:    { "error": "...", "code": "DOSAGE_001" } formatida
Timeout:   AI endpointlar uchun 30s (LLM slow bo'lishi mumkin)
Cache:     daily-tip — 24h (user_id + date key)
           dosage — cache kerak emas (real-time hisob)
Language:  Barcha AI javoblar O'zbek tilida (Lotin yozuvi)
Rate limit: AI endpointlarga IP/user bo'yicha 20 req/daqiqa
```

---

*Frontend repository: `ifoda-mobile` (Vue 3 + Capacitor)*
*Bu spec bo'yicha savollar bo'lsa frontend API fayllarini ko'ring: `src/api/`*
