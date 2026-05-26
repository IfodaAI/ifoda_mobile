import api from './index'
import type { User } from './types'

export interface InitAuthResponse {
  token: string
  tg_url: string
}

export interface CheckAuthResponse {
  status: 'pending' | 'success' | 'expired'
  access_token?: string
  refresh_token?: string
  user?: User
}

export interface TokenRefreshResponse {
  access: string
}

/**
 * Bot deep link init — Telegram auth boshida.
 * `_silent` so the global toast doesn't fire — LoginView surfaces the error
 * inline (Alert above the CTA), which is the right UX for a mobile app.
 */
export async function initTelegramAuth() {
  const response = await api.post<InitAuthResponse>(
    '/api/auth/telegram/bot/init/',
    undefined,
    { _silent: true } as Parameters<typeof api.post>[2],
  )
  return response.data
}

/**
 * Polling — JWT tayyor bo'lguncha.
 * Marked `_silent` so polling network errors don't spam the global toast —
 * polling has its own backoff + on-screen status.
 */
export async function checkTelegramAuth(token: string) {
  const response = await api.get<CheckAuthResponse>(
    '/api/auth/telegram/bot/check/',
    {
      params: { token },
      _silent: true,
    } as Parameters<typeof api.get>[1],
  )
  return response.data
}

/**
 * Token yangilash
 */
export async function refreshToken(refreshToken: string) {
  const response = await api.post<TokenRefreshResponse>(
    '/api/token/refresh/',
    {
      refresh: refreshToken,
    }
  )
  return response.data
}

/**
 * Joriy user ma'lumotlari
 */
export async function getCurrentUser() {
  const response = await api.get<User>('/api/auth/me/')
  return response.data
}
