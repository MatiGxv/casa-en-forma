package cl.familia.casaenforma;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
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
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!r.getUrl().toString().equals(BASE + "app.js")) return null;
        try { return new WebResourceResponse("text/javascript", "utf-8", getAssets().open("app.js")); }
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
