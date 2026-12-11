package com.dexarena.originals;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public final class ArenaActivity extends Activity {
    private static final int IMPORT = 1, EXPORT = 2;
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private static final Set<String> PAGES = new HashSet<>(Arrays.asList(
        "/", "/arena", "/battle", "/gauntlet", "/replay", "/save"));
    private WebView game;
    private ValueCallback<Uri[]> fileSelection;
    private String exportJson;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(9, 13, 22));
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(9, 13, 22));
        frame.addView(game, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        game.addJavascriptInterface(new DeviceActions(), "DexArenaDevice");
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !isLocal(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (!isLocal(uri) || path == null || !request.getMethod().equals("GET")) return missing();
                String asset;
                if (PAGES.contains(path)) asset = "index.html";
                else if (path.matches("/(?:original|static|fonts)/[A-Za-z0-9_./-]+") && !path.contains(".."))
                    asset = path.substring(1);
                else if (path.equals("/device.js")) asset = "device.js";
                else return missing();
                try {
                    return new WebResourceResponse(mime(asset), null, getAssets().open(asset));
                } catch (IOException e) { return missing(); }
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileSelection != null) fileSelection.onReceiveValue(null);
                fileSelection = callback;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
                startActivityForResult(pick, IMPORT);
                return true;
            }
        });
        if (saved != null) exportJson = saved.getString("export");
        if (saved == null || game.restoreState(saved) == null) {
            Uri link = getIntent().getData();
            String url = ORIGIN + "/";
            if (link != null && "dexarena".equals(link.getScheme()) && "game".equals(link.getHost()) &&
                ("/replay".equals(link.getPath()) || "/arena".equals(link.getPath()))) {
                url = ORIGIN + link.getPath() + (link.getEncodedFragment() == null ? "" : "#" + link.getEncodedFragment());
            }
            game.loadUrl(url);
        }
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    public final class DeviceActions {
        @JavascriptInterface public void shareText(String title, String text) {
            runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TEXT, text), null)));
        }
        @JavascriptInterface public void copyText(String text) {
            runOnUiThread(() -> ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE))
                .setPrimaryClip(ClipData.newPlainText("DexArena", text)));
        }
        @JavascriptInterface public void exportSave(String name, String json) {
            runOnUiThread(() -> {
                if (exportJson != null) return;
                exportJson = json;
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, name), EXPORT);
            });
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == IMPORT && fileSelection != null) {
            fileSelection.onReceiveValue(uri == null ? null : new Uri[]{uri});
            fileSelection = null;
        } else if (code == EXPORT) {
            String json = exportJson;
            exportJson = null;
            if (uri == null || json == null) return;
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException();
                out.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException e) {
                new AlertDialog.Builder(this).setMessage("Could not write the save file. Choose another location and try again.")
                    .setPositiveButton("OK", null).show();
                return;
            }
            Toast.makeText(this, "DexArena save exported", Toast.LENGTH_SHORT).show();
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        game.saveState(state);
        if (exportJson != null) state.putString("export", exportJson);
    }

    @Override public void onBackPressed() {
        if (game.canGoBack()) game.goBack();
        else super.onBackPressed();
    }
}
