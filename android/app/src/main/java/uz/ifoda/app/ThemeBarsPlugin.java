package uz.ifoda.app;

import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Bridges the in-app data-theme attribute to MainActivity's native bar
// backdrop views, so manual theme overrides (useTheme: 'light' | 'dark')
// flip the status / nav bars on Android 15+ where the system uiMode does
// not match the app's chosen theme.
@CapacitorPlugin(name = "ThemeBars")
public class ThemeBarsPlugin extends Plugin {

  @PluginMethod
  public void setTheme(PluginCall call) {
    Boolean isDark = call.getBoolean("isDark", false);
    if (isDark == null) isDark = false;
    final boolean dark = isDark;
    getActivity().runOnUiThread(() -> {
      MainActivity activity = (MainActivity) getActivity();
      activity.applyAppTheme(dark);
    });
    call.resolve();
  }

  // Per-page override: JS resolves CSS variables to concrete #RRGGBB strings
  // and sends them in. Light/dark is handled token-side, so the only thing
  // we need natively is which color to paint each bar. `isDark` controls
  // icon brightness (light icons on dark surfaces).
  @PluginMethod
  public void setColors(PluginCall call) {
    String statusHex = call.getString("statusColor");
    String navHex    = call.getString("navColor");
    Boolean isDarkObj = call.getBoolean("isDark", false);
    final boolean isDark = isDarkObj != null && isDarkObj;

    final Integer statusColor = parseColor(statusHex);
    final Integer navColor    = parseColor(navHex);

    getActivity().runOnUiThread(() -> {
      MainActivity activity = (MainActivity) getActivity();
      activity.applyBars(statusColor, navColor, isDark);
    });
    call.resolve();
  }

  private static Integer parseColor(String hex) {
    if (hex == null || hex.isEmpty()) return null;
    try {
      return Color.parseColor(hex);
    } catch (IllegalArgumentException e) {
      return null;
    }
  }
}
