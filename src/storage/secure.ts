import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { SecureStorage } from '@aparajita/capacitor-secure-storage'

const PREFIX = 'ifodaai_'

// Single-flight promise so concurrent callers all await the same
// `setKeyPrefix` operation. Previously we used a boolean flag flipped BEFORE
// the await, which let a second concurrent caller skip the wait and run
// `SecureStorage.get(...)` before the prefix was actually applied —
// returning null for keys that were stored under the prefix in a prior
// session. Caused tokens to look "lost" on every cold start.
let prefixPromise: Promise<void> | null = null

function ensurePrefix(): Promise<void> {
  if (prefixPromise) return prefixPromise
  prefixPromise = (async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        await SecureStorage.setKeyPrefix(PREFIX)
      }
    } catch {
      // ignore — fall back to unprefixed keys
    }
  })()
  return prefixPromise
}

function prefKey(key: string) {
  return `${PREFIX}${key}`
}

export async function secureSet(key: string, value: string | null) {
  await ensurePrefix()
  if (Capacitor.isNativePlatform()) {
    if (value == null) {
      await SecureStorage.remove(key)
      return
    }
    await SecureStorage.set(key, value)
    return
  }

  // Web/dev fallback
  if (value == null) {
    await Preferences.remove({ key: prefKey(key) })
  } else {
    await Preferences.set({ key: prefKey(key), value })
  }
}

export async function secureGet(key: string): Promise<string | null> {
  await ensurePrefix()
  if (Capacitor.isNativePlatform()) {
    const v = await SecureStorage.get(key)
    return (v ?? null) as string | null
  }
  const { value } = await Preferences.get({ key: prefKey(key) })
  return value ?? null
}

export async function secureRemove(key: string) {
  await secureSet(key, null)
}
