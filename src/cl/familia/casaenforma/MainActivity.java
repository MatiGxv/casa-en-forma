package cl.familia.casaenforma;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;

public class MainActivity extends Activity {
  private static final String BASE = "https://casaenforma.local/";
  private WebView web;
  private ValueCallback<Uri[]> pending;
  private Uri photo;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (b != null && b.getString("photo") != null) photo = Uri.parse(b.getString("photo"));
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new Bridge(), "App");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (!u.equals(BASE + "app.js") && !u.equals(BASE + "fig.js") && !u.equals(BASE + "rpg.js") && !u.equals(BASE + "avatar.js")) return null;
        try { return new WebResourceResponse("text/javascript", "utf-8", getAssets().open(u.substring(BASE.length()))); }
        catch (IOException e) { return null; }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pending != null) pending.onReceiveValue(null);
        pending = cb;
        Intent pick = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
        Intent chooser = Intent.createChooser(pick, "Foto del plato");
        try {
          ContentValues cv = new ContentValues();
          cv.put(MediaStore.Images.Media.DISPLAY_NAME, "plato_" + System.currentTimeMillis() + ".jpg");
          cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
          photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
          Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo);
          cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
          chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { cam });
        } catch (Exception e) { photo = null; }
        startActivityForResult(chooser, 1);
        return true;
      }
    });
    setContentView(web);
    try (InputStream in = getAssets().open("index.html")) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] buf = new byte[4096]; int n;
      while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
      web.loadDataWithBaseURL(BASE, out.toString("UTF-8"), "text/html", "utf-8", null);
    } catch (IOException e) { throw new RuntimeException(e); }
  }

  class Bridge {
    @JavascriptInterface public boolean isDark() {
      return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
    @JavascriptInterface public void bars(final String color, final boolean dark) {
      runOnUiThread(new Runnable() { public void run() {
        try {
          int c = Color.parseColor(color);
          getWindow().setStatusBarColor(c);
          getWindow().setNavigationBarColor(c);
          getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10);
        } catch (Exception e) { }
      }});
    }
    @JavascriptInterface public void water(String name, int every, int from, int to) {
      if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
        requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 2);
      Water.prefs(MainActivity.this).edit().putString("name", name).putInt("every", Math.max(1, every)).putInt("from", from).putInt("to", to).putBoolean("on", true).apply();
      Water.schedule(MainActivity.this);
    }
    @JavascriptInterface public void waterDone(String day) { Water.prefs(MainActivity.this).edit().putString("done", day).apply(); }
    @JavascriptInterface public void daily(String name, int hour) {
      if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
        requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 2);
      Water.prefs(MainActivity.this).edit().putString("dname", name).putInt("hour", hour).putBoolean("daily", true).apply();
      Water.scheduleDaily(MainActivity.this);
    }
    @JavascriptInterface public void dailyDone(String day) { Water.prefs(MainActivity.this).edit().putString("ddone", day).apply(); }
    @JavascriptInterface public void dailyOff() {
      Water.prefs(MainActivity.this).edit().putBoolean("daily", false).apply();
      Water.scheduleDaily(MainActivity.this);
    }
    @JavascriptInterface public void waterOff() {
      Water.prefs(MainActivity.this).edit().putBoolean("on", false).apply();
      Water.schedule(MainActivity.this);
    }
  }

  @Override public void onConfigurationChanged(Configuration c) {
    super.onConfigurationChanged(c);
    web.evaluateJavascript("window.theme&&window.theme()", null);
  }

  @Override protected void onSaveInstanceState(Bundle b) {
    super.onSaveInstanceState(b);
    if (photo != null) b.putString("photo", photo.toString());
  }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    Uri picked = data == null ? null : data.getData();
    Uri result = null;
    if (res == RESULT_OK) result = picked != null ? picked : photo;
    if (photo != null && (res != RESULT_OK || picked != null)) {
      try { getContentResolver().delete(photo, null, null); } catch (Exception e) { }
    }
    photo = null;
    if (pending != null) pending.onReceiveValue(result == null ? null : new Uri[] { result });
    pending = null;
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.back&&window.back()", r -> { if (!"true".equals(r)) finish(); });
  }
}
