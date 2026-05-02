import api from './index'

export interface DailyTipResponse {
  tip: string
  tip_type: 'spraying' | 'irrigation' | 'fertilizer' | 'warning' | 'general'
  icon: 'sun' | 'cloud' | 'rain' | 'snow' | 'wind' | 'thermometer'
  products: string[]
  date: string
}

export interface DosageItem {
  product_id: string
  product_name: string
  sku_id: string
  sku_label: string
  qty_needed: number
  unit: string
  dose_explanation: string
  price_per_unit: number
  total_price: number
}

export interface DosageResponse {
  summary: string
  items: DosageItem[]
  total_price: number
  note: string | null
}

export interface DosageRequest {
  crop: string
  area_value: number
  area_unit: 'sotka' | 'gektar' | 'm2' | 'dona'
  problem?: string
  product_ids?: string[]
}

export async function getDailyTip(params?: {
  region?: string
  temp_c?: number
  weather_code?: number
}) {
  const response = await api.get<DailyTipResponse>('/api/ai/daily-tip/', { params, timeout: 15000 })
  return response.data
}

export async function calculateDosage(request: DosageRequest) {
  const response = await api.post<DosageResponse>('/api/ai/dosage/', request, { timeout: 30000 })
  return response.data
}
