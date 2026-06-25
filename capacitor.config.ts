import type { CapacitorConfig } from '@capacitor/cli';

// Live-reload Vite dev serverdan ishlatish uchun:
//   CAP_LIVE_RELOAD=1 npx cap sync android
// Release build'da bu o'zgaruvchi berilmaydi va `server` bloki qo'shilmaydi
// (aks holda APK/AAB emulatordagi URL'ga ulanmoqchi bo'lib oq ekran beradi).
const isLiveReload = process.env.CAP_LIVE_RELOAD === '1';

const config: CapacitorConfig = {
  appId: 'uz.ifoda.app',
  appName: 'Ifoda',
  webDir: 'dist',
  ...(isLiveReload && {
    server: {
      url: 'http://10.0.2.2:5175',
      cleartext: true,
    },
  }),
  plugins: {
    // Route `fetch` / `XMLHttpRequest` through the native HTTP client
    // (URLSession on iOS, OkHttp on Android) instead of the WebView. Bypasses
    // browser CORS entirely — the Capacitor origin (`capacitor://localhost`
    // on iOS, `https://localhost` on Android) is not a real HTTP origin, so
    // backend CORS allowlists almost never include it and every request dies
    // with `ERR_NETWORK` before even reaching the server. Native HTTP has no
    // CORS layer, so the request goes straight through.
    //
    // Note: WebSocket is unaffected (CORS doesn't apply to WS, only the
    // server-side Origin check does — handle that in Django if needed).
    CapacitorHttp: { enabled: true },
    // iOS notch/Dynamic Island: prevent the native status bar from overlaying
    // the WebView. When it overlays, content can appear "too high" under the
    // island even if CSS safe-area padding is present (varies by iOS version,
    // WKWebView insets, and transparency). Turning overlay off makes the
    // WebView start below the status bar consistently.
    // WebView sits BELOW the status bar (not under it). The status bar is its
    // own strip whose color is set via StatusBar.setBackgroundColor() to match
    // our surface. The system navigation bar is colored from MainActivity to
    // match our bottom nav. No env() safe-area math needed on Android.
    StatusBar: {
      overlaysWebView: false,
    },
  },
};

export default config;
