package com.buchiboom.gundamassembler;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/index.html";
    private static final int IMPORT = 10, EXPORT = 11;
    private WebView browser;
    private ValueCallback<Uri[]> picker;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final FilesBridge bridge = new FilesBridge();
    private File pending;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        browser = new WebView(this);
        browser.setBackgroundColor(0xfff3f6fa);
        browser.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        browser.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.isForMainFrame() && HOME.equals(r.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                    } catch (IOException ex) { return denied(); }
                }
                return denied();
            }
            private WebResourceResponse denied() {
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null,
                                              new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (r.isForMainFrame() && "https".equals(u.getScheme())
                        && "global.bandai-hobby.net".equals(u.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
                    catch (android.content.ActivityNotFoundException ex) { message("No browser available."); }
                }
                return true;
            }
        });
        browser.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                        FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = result;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,
                        new String[]{"application/json", "text/plain", "application/octet-stream"});
                try { startActivityForResult(intent, IMPORT); }
                catch (android.content.ActivityNotFoundException ex) {
                    picker.onReceiveValue(null);
                    picker = null;
                    message("No file picker available.");
                }
                return true;
            }
        });
        browser.addJavascriptInterface(bridge, "AssemblerFiles");
        setContentView(browser);
        browser.loadUrl(HOME);
    }

    @Override public void onBackPressed() {
        browser.evaluateJavascript("window.handleAndroidBack && window.handleAndroidBack()", value -> {
            if (!"true".equals(value)) finish();
        });
    }

    private void message(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_SHORT).show());
    }

    private final class FilesBridge {
        private File temp;
        private FileOutputStream stream;
        private String name, mime;

        @JavascriptInterface public synchronized boolean begin(String title, String type) {
            cancel();
            if (!"application/pdf".equals(type) && !"application/json".equals(type)) return false;
            name = title.replaceAll("[^\\p{L}\\p{M}\\p{N} ._-]", "_");
            mime = type;
            try {
                temp = File.createTempFile("ga-", ".tmp", getCacheDir());
                stream = new FileOutputStream(temp);
                return true;
            } catch (IOException ex) { cancel(); return false; }
        }

        @JavascriptInterface public synchronized boolean append(String encoded) {
            if (stream == null || encoded.length() > 262144) return false;
            try {
                stream.write(Base64.decode(encoded, Base64.NO_WRAP));
                return true;
            } catch (IOException | IllegalArgumentException ex) { cancel(); return false; }
        }

        @JavascriptInterface public synchronized void finish() {
            if (stream == null) return;
            try { stream.close(); }
            catch (IOException ex) { cancel(); message("File preparation failed."); return; }
            final File ready = temp;
            final String title = name, type = mime;
            stream = null;
            temp = null;
            runOnUiThread(() -> present(ready, title, type));
        }

        @JavascriptInterface public synchronized void cancel() {
            if (stream != null) try { stream.close(); } catch (IOException ignored) {}
            if (temp != null) temp.delete();
            stream = null;
            temp = null;
        }
    }

    private void present(File file, String title, String type) {
        if (isFinishing() || isDestroyed()) { file.delete(); return; }
        try {
            pending = file;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(type).putExtra(Intent.EXTRA_TITLE, title);
            startActivityForResult(intent, EXPORT);
        } catch (RuntimeException ex) {
            file.delete();
            pending = null;
            message("No compatible system service available.");
        }
    }

    @Override protected void onActivityResult(int code, int status, Intent result) {
        super.onActivityResult(code, status, result);
        Uri uri = status == RESULT_OK && result != null ? result.getData() : null;
        if (code == IMPORT && picker != null) {
            picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picker = null;
        } else if (code == EXPORT && pending != null) {
            File file = pending;
            pending = null;
            if (uri == null) { file.delete(); return; }
            io.execute(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException();
                    copy(file, out);
                    message("File saved.");
                } catch (IOException | RuntimeException ex) { message("Could not save file."); }
                finally { file.delete(); }
            });
        }
    }

    private static void copy(File file, OutputStream out) throws IOException {
        try (InputStream in = new FileInputStream(file)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
        }
    }

    @Override protected void onDestroy() {
        if (picker != null) picker.onReceiveValue(null);
        bridge.cancel();
        if (pending != null) pending.delete();
        browser.destroy();
        io.shutdown();
        super.onDestroy();
    }
}
