package br.pedro.desenhar;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Base64;
import android.util.Log;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Casca nativa comum: um WebView com o app servido de um endereço https interno
 * (os arquivos vêm de assets/web) e uma ponte "App" para arquivos, compartilhar,
 * vibração e barras do sistema.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String BASE = "https://" + HOST + "/";
    static final int REQ_EXPORT = 7101, REQ_IMPORT = 7102;
    static final String TAG = "Desenhar";

    WebView web;
    File raiz;
    String exportCb, importCb;
    byte[] exportData;
    Extra extra;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        raiz = getFilesDir();
        Window w = getWindow();
        w.setStatusBarColor(0xFFF7F4EE);
        w.setNavigationBarColor(0xFFF7F4EE);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF7F4EE);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);
        // caneta: entrega cada ponto assim que chega, sem esperar o lote do próximo quadro (menos atraso)
        web.setOnTouchListener((v, ev) -> {
            if (ev.getActionMasked() == MotionEvent.ACTION_DOWN && ev.getToolType(0) == MotionEvent.TOOL_TYPE_STYLUS) v.requestUnbufferedDispatch(ev);
            return false;
        });
        boolean depurar = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        try {   // para testes: "adb shell setprop debug.pedro.webview 1" libera a depuração do WebView
            Class<?> sp = Class.forName("android.os.SystemProperties");
            if ("1".equals(sp.getMethod("get", String.class).invoke(null, "debug.pedro.webview"))) depurar = true;
        } catch (Exception ignored) { }
        if (depurar) WebView.setWebContentsDebuggingEnabled(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d(TAG, m.messageLevel() + " " + m.message() + " @" + m.sourceId() + ":" + m.lineNumber());
                return true;
            }
        });
        web.addJavascriptInterface(new Ponte(), "App");
        extra = Extra.criar(this);
        if (extra != null) web.addJavascriptInterface(extra, "Nativo");
        web.loadUrl(BASE + "index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.Aplicativo && Aplicativo.voltar()) ? 'y' : 'n'", v -> {
            if (!"\"y\"".equals(v)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onPause() {
        if (web != null) web.evaluateJavascript("window.Aplicativo && Aplicativo.pausar()", null);
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.Aplicativo && Aplicativo.retomar && Aplicativo.retomar()", null);
    }

    @Override
    protected void onDestroy() {
        if (extra != null) extra.fechar();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    /** Chama window.__nativo(id, ok, dados) no WebView. */
    void retorno(String id, boolean ok, String dados) {
        if (web == null || id == null) return;
        final String js = "window.__nativo && __nativo(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(dados == null ? "" : dados) + ")";
        web.post(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    static byte[] lerTudo(InputStream in, int limite) throws IOException {
        if (in == null) throw new IOException("sem dados");
        try (InputStream is = in) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n, total = 0;
            while ((n = is.read(buf)) > 0) {
                total += n;
                if (total > limite) throw new IOException("arquivo grande demais");
                bo.write(buf, 0, n);
            }
            return bo.toByteArray();
        }
    }

    static void gravarAtomico(File f, byte[] dados) throws IOException {
        File pai = f.getParentFile();
        if (pai != null) pai.mkdirs();
        File tmp = new File(pai, f.getName() + ".tmp");
        try (FileOutputStream os = new FileOutputStream(tmp)) {
            os.write(dados);
            os.getFD().sync();
        }
        if (!tmp.renameTo(f)) {
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(dados); }
            tmp.delete();
        }
    }

    /** Caminho relativo seguro dentro da pasta do app (subpastas permitidas). */
    File arquivo(String rel) {
        if (rel == null || rel.isEmpty() || rel.length() > 300 || rel.contains("..") || rel.contains("\\") || rel.startsWith("/")) return null;
        return new File(raiz, "dados/" + rel);
    }

    static boolean apagarArvore(File f) {
        if (f.isDirectory()) {
            File[] fs = f.listFiles();
            if (fs != null) for (File c : fs) apagarArvore(c);
        }
        return f.delete();
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_EXPORT) {
            String cb = exportCb; byte[] d = exportData;
            exportCb = null; exportData = null;
            if (res != RESULT_OK || data == null || data.getData() == null) { retorno(cb, false, "cancelado"); return; }
            OutputStream os = null;
            try {
                try { os = getContentResolver().openOutputStream(data.getData(), "wt"); }
                catch (Exception e) { os = getContentResolver().openOutputStream(data.getData(), "w"); }
                if (os == null) throw new IOException("sem acesso");
                os.write(d); os.flush();
                retorno(cb, true, "");
            } catch (Exception e) {
                retorno(cb, false, String.valueOf(e.getMessage()));
            } finally {
                try { if (os != null) os.close(); } catch (IOException ignored) { }
            }
        } else if (req == REQ_IMPORT) {
            String cb = importCb;
            importCb = null;
            if (res != RESULT_OK || data == null || data.getData() == null) { retorno(cb, false, "cancelado"); return; }
            try {
                byte[] b = lerTudo(getContentResolver().openInputStream(data.getData()), 64 << 20);
                retorno(cb, true, Base64.encodeToString(b, Base64.NO_WRAP));
            } catch (Exception e) {
                retorno(cb, false, String.valueOf(e.getMessage()));
            }
        }
    }

    static String tipo(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".txt")) return "text/plain";
        if (p.endsWith(".gz")) return "application/gzip";
        return "application/octet-stream";
    }

    class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            Map<String, String> h = new HashMap<>();
            if (!HOST.equals(u.getHost()))
                return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", h, new ByteArrayInputStream(new byte[0]));
            String path = u.getPath();
            if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
            if (path.contains("..")) path = "/index.html";
            String m = tipo(path);
            h.put("Cache-Control", "no-cache");
            try {
                InputStream in = getAssets().open("web" + path);
                boolean texto = m.startsWith("text/") || m.equals("application/json") || m.equals("image/svg+xml");
                return new WebResourceResponse(m, texto ? "utf-8" : null, 200, "OK", h, in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (HOST.equals(u.getHost())) return false;
            abrirFora(u);
            return true;
        }
    }

    void abrirFora(Uri u) {
        String sch = u.getScheme();
        if (!"https".equals(sch) && !"http".equals(sch)) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
    }

    void vibrar(String tipo) {
        try {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            VibrationEffect e;
            if (Build.VERSION.SDK_INT >= 29) {
                switch (tipo) {
                    case "forte": e = VibrationEffect.createPredefined(VibrationEffect.EFFECT_HEAVY_CLICK); break;
                    case "duplo": e = VibrationEffect.createPredefined(VibrationEffect.EFFECT_DOUBLE_CLICK); break;
                    case "clique": e = VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK); break;
                    case "erro": e = VibrationEffect.createWaveform(new long[]{0, 40, 60, 40}, -1); break;
                    case "vitoria": e = VibrationEffect.createWaveform(new long[]{0, 30, 50, 30, 50, 80}, -1); break;
                    default: e = VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK);
                }
            } else {
                e = VibrationEffect.createOneShot("forte".equals(tipo) ? 40 : 12, VibrationEffect.DEFAULT_AMPLITUDE);
            }
            v.vibrate(e);
        } catch (Exception ignored) { }
    }

    class Ponte {
        @JavascriptInterface
        public String ler(String rel) {
            File f = arquivo(rel);
            if (f == null || !f.isFile()) return null;
            try { return new String(lerTudo(new FileInputStream(f), 64 << 20), StandardCharsets.UTF_8); }
            catch (IOException e) { return null; }
        }

        @JavascriptInterface
        public boolean gravar(String rel, String conteudo) {
            File f = arquivo(rel);
            if (f == null || conteudo == null) return false;
            try { gravarAtomico(f, conteudo.getBytes(StandardCharsets.UTF_8)); return true; }
            catch (IOException e) { Log.w(TAG, "gravar " + rel, e); return false; }
        }

        @JavascriptInterface
        public String lerBase64(String rel) {
            File f = arquivo(rel);
            if (f == null || !f.isFile()) return null;
            try { return Base64.encodeToString(lerTudo(new FileInputStream(f), 64 << 20), Base64.NO_WRAP); }
            catch (IOException e) { return null; }
        }

        @JavascriptInterface
        public boolean gravarBase64(String rel, String b64) {
            File f = arquivo(rel);
            if (f == null || b64 == null) return false;
            try { gravarAtomico(f, Base64.decode(b64, Base64.DEFAULT)); return true; }
            catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public String listar(String rel) {
            File d = (rel == null || rel.isEmpty()) ? new File(raiz, "dados") : arquivo(rel);
            JSONArray a = new JSONArray();
            if (d != null && d.isDirectory()) {
                File[] fs = d.listFiles();
                if (fs != null) for (File f : fs) {
                    if (f.getName().endsWith(".tmp")) continue;
                    try {
                        JSONObject o = new JSONObject();
                        o.put("nome", f.getName());
                        o.put("pasta", f.isDirectory());
                        o.put("tam", f.length());
                        o.put("mod", f.lastModified());
                        a.put(o);
                    } catch (Exception ignored) { }
                }
            }
            return a.toString();
        }

        @JavascriptInterface
        public boolean apagar(String rel) {
            File f = arquivo(rel);
            return f != null && f.exists() && apagarArvore(f);
        }

        @JavascriptInterface
        public boolean mover(String de, String para) {
            File a = arquivo(de), b = arquivo(para);
            if (a == null || b == null || !a.exists()) return false;
            if (b.getParentFile() != null) b.getParentFile().mkdirs();
            return a.renameTo(b);
        }

        @JavascriptInterface
        public void exportar(final String cb, final String nome, final String mime, final String b64) {
            final byte[] d;
            try { d = Base64.decode(b64, Base64.DEFAULT); } catch (Exception e) { retorno(cb, false, "dados inválidos"); return; }
            runOnUiThread(() -> {
                exportCb = cb; exportData = d;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                i.putExtra(Intent.EXTRA_TITLE, nome);
                try { startActivityForResult(i, REQ_EXPORT); }
                catch (Exception e) { exportCb = null; exportData = null; retorno(cb, false, String.valueOf(e.getMessage())); }
            });
        }

        @JavascriptInterface
        public void importar(final String cb, final String mime) {
            runOnUiThread(() -> {
                importCb = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime == null || mime.isEmpty() ? "*/*" : mime);
                try { startActivityForResult(i, REQ_IMPORT); }
                catch (Exception e) { importCb = null; retorno(cb, false, String.valueOf(e.getMessage())); }
            });
        }

        @JavascriptInterface
        public void compartilhar(final String nome, final String mime, final String b64, final String titulo) {
            try {
                if (nome == null || nome.contains("/") || nome.contains("..")) return;
                File dir = new File(getCacheDir(), "share");
                dir.mkdirs();
                File[] velhos = dir.listFiles();
                if (velhos != null) for (File f : velhos) f.delete();
                File f = new File(dir, nome);
                gravarAtomico(f, Base64.decode(b64, Base64.DEFAULT));
                final Uri u = Uri.parse("content://" + getPackageName() + ".share/" + Uri.encode(nome));
                runOnUiThread(() -> {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType(mime);
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.setClipData(ClipData.newRawUri(nome, u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try { startActivity(Intent.createChooser(i, titulo == null ? nome : titulo)); } catch (Exception ignored) { }
                });
            } catch (Exception e) {
                Log.w(TAG, "compartilhar", e);
            }
        }

        @JavascriptInterface
        public void vibrar(String tipo) { MainActivity.this.vibrar(tipo == null ? "" : tipo); }

        @JavascriptInterface
        public void abrirLink(final String url) { runOnUiThread(() -> abrirFora(Uri.parse(url))); }

        @JavascriptInterface
        public String versao() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
            catch (Exception e) { return "?"; }
        }

        @JavascriptInterface
        public String idioma() { return Locale.getDefault().toLanguageTag(); }

        @JavascriptInterface
        public void telaLigada(final boolean sim) {
            runOnUiThread(() -> {
                if (sim) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void telaCheia(final boolean sim) {
            runOnUiThread(() -> {
                Window w = getWindow();
                if (Build.VERSION.SDK_INT >= 30) {
                    WindowInsetsController c = w.getInsetsController();
                    if (c == null) return;
                    if (sim) {
                        c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    } else c.show(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                } else {
                    View d = w.getDecorView();
                    d.setSystemUiVisibility(sim ? (View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY) : 0);
                }
            });
        }

        @JavascriptInterface
        public void barras(final String cor, final boolean clara) {
            runOnUiThread(() -> {
                try {
                    int c = Color.parseColor(cor);
                    Window w = getWindow();
                    w.setStatusBarColor(c);
                    w.setNavigationBarColor(c);
                    View d = w.getDecorView();
                    int f = d.getSystemUiVisibility();
                    int mask = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    d.setSystemUiVisibility(clara ? (f | mask) : (f & ~mask));
                } catch (Exception ignored) { }
            });
        }
    }
}
