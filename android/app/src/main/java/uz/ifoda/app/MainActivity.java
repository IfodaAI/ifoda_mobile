package uz.ifoda.app;

import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.InsetDrawable;
import android.graphics.drawable.LayerDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

  // null = follow OS uiMode; true/false = explicit app-level override from JS.
  private Boolean appThemeDark = null;

  // Per-page override colors (set from JS via ThemeBarsPlugin.setColors).
  // null = fall back to STATUS_/NAV_ tokens below.
  private Integer overrideStatusColor = null;
  private Integer overrideNavColor    = null;


  // System bars follow the active theme so the device shell fuses with the
  // app surface. Status bar mirrors --bg, nav bar uses --surface-container
  // (slightly lighter/darker than bg) so the BottomNav strip is subtly
  // distinguished from the page above it.
  private static final int STATUS_LIGHT = 0xFFF6FAF5; // --bg (light)
  private static final int STATUS_DARK  = 0xFF0C140E; // --bg (dark)
  private static final int NAV_LIGHT    = 0xFFE5F1E6; // --surface-container (light)
  private static final int NAV_DARK     = 0xFF1A241D; // --surface-container (dark)

  // Two thin views inserted into the decor's root: one painted at the top
  // (status bar area), one at the bottom (nav bar area). They are sized via
  // WindowInsets so they exactly match the system bars even with gesture nav,
  // 3-button nav, foldables, etc.
  private View statusBarBg;
  private View navBarBg;

  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(ThemeBarsPlugin.class);
    super.onCreate(savedInstanceState);
    installSystemBarBackgrounds();
    applySystemBars();
  }

  // Called from ThemeBarsPlugin when JS data-theme changes. Forces the bar
  // colors to follow the app's chosen theme instead of OS uiMode.
  public void applyAppTheme(boolean isDark) {
    appThemeDark = isDark;
    // Clear per-page overrides so theme toggle returns to defaults until the
    // next route applies its own colors.
    overrideStatusColor = null;
    overrideNavColor = null;
    applySystemBars();
  }

  // Called from ThemeBarsPlugin.setColors — per-route override resolved from
  // CSS tokens on the JS side. Pass null for either color to fall back to
  // the default token. isDark controls icon brightness (light icons on dark).
  public void applyBars(Integer statusColor, Integer navColor, boolean isDark) {
    appThemeDark = isDark;
    overrideStatusColor = statusColor;
    overrideNavColor = navColor;
    applySystemBars();
  }

  private void installSystemBarBackgrounds() {
    // The decor's child at index 0 is the content frame (where Capacitor's
    // WebView lives). We attach our color views to the decor itself so they
    // sit BEHIND/UNDER the system bars (which are transparent on Android 15+).
    ViewGroup decor = (ViewGroup) getWindow().getDecorView();

    statusBarBg = new View(this);
    navBarBg = new View(this);

    // Add as first children so they're under the WebView content visually.
    decor.addView(statusBarBg, new ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT, 0));
    decor.addView(navBarBg, new ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT, 0));

    ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
      Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
      // Resize bg views to match the system-bar insets.
      ViewGroup.LayoutParams topLp = statusBarBg.getLayoutParams();
      topLp.height = bars.top;
      statusBarBg.setLayoutParams(topLp);
      statusBarBg.setTranslationY(0);

      ViewGroup.LayoutParams botLp = navBarBg.getLayoutParams();
      botLp.height = bars.bottom;
      navBarBg.setLayoutParams(botLp);
      // Pin to bottom by translating Y to (decorHeight - barHeight).
      navBarBg.setTranslationY(v.getHeight() - bars.bottom);
      return insets;
    });
  }

  @Override
  public void onConfigurationChanged(Configuration newConfig) {
    super.onConfigurationChanged(newConfig);
    applySystemBars();
  }

  @Override
  public void onResume() {
    super.onResume();
    // Re-apply after returning from background — some OEMs reset bar colors.
    applySystemBars();
  }

  private void applySystemBars() {
    // App-level override (from JS) wins over OS uiMode.
    boolean isDark = appThemeDark != null
      ? appThemeDark
      : (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
          == Configuration.UI_MODE_NIGHT_YES;

    int statusColor = overrideStatusColor != null
      ? overrideStatusColor
      : (isDark ? STATUS_DARK : STATUS_LIGHT);
    int navColor    = overrideNavColor != null
      ? overrideNavColor
      : (isDark ? NAV_DARK : NAV_LIGHT);

    // Android 15+ (SDK 35) enforces edge-to-edge: setStatusBarColor /
    // setNavigationBarColor are deprecated no-ops. We paint our own colored
    // backdrop views (installSystemBarBackgrounds) and the transparent system
    // bars reveal them.
    if (statusBarBg != null) statusBarBg.setBackgroundColor(statusColor);
    if (navBarBg != null) navBarBg.setBackgroundColor(navColor);

    // Kept for older Android (<15) where these still take effect.
    getWindow().setStatusBarColor(statusColor);
    getWindow().setNavigationBarColor(navColor);

    // Both bars follow the theme: light surface → dark icons; dark → light.
    View decor = getWindow().getDecorView();
    WindowInsetsControllerCompat controller =
      WindowCompat.getInsetsController(getWindow(), decor);
    controller.setAppearanceLightStatusBars(!isDark);
    controller.setAppearanceLightNavigationBars(!isDark);
  }
}
