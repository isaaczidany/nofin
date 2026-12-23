package app.nofin;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> pick; // arquivo de extrato escolhido pela pessoa
    private String pending;            // atalho vindo do widget ("tx" = lançar)

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        // Sem captura de tela e sem prévia do saldo na lista de apps recentes.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        web = new WebView(this);
        web.setFitsSystemWindows(true);
        if (Build.VERSION.SDK_INT >= 30) // Android 15 desenha atrás das barras: afasta o app da barra de status e da de navegação
            web.setOnApplyWindowInsetsListener((v, in) -> {
                Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100)); // respeita o tamanho de fonte do sistema
        web.addJavascriptInterface(new Bridge(), "NofinBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true; // nunca sai do app para outra página
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                deliver();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(i, null), 1);
                } catch (Exception e) {
                    pick = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        pending = getIntent().getStringExtra("a");
        if (saved == null) web.loadUrl("file:///android_asset/index.html");
        else web.restoreState(saved);
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == 1 && pick != null) {
            pick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            pick = null;
        } else super.onActivityResult(code, result, data);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        pending = i.getStringExtra("a");
        deliver();
    }

    private void deliver() { // o app abre a folha de lançamento assim que estiver desbloqueado
        if (!"tx".equals(pending)) return;
        pending = null;
        web.evaluateJavascript("window.nofinPending='tx';window.nofinAct&&nofinAct()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() { // voltar fecha a folha aberta ou volta para a tela anterior do app
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /**
     * Constante de retorno de toque para "ok", "pay" ou "err"; -1 para o resto. CONFIRM e REJECT só existem a partir
     * da API 30 (minSdk 26).
     */
    static int hapticFor(String kind) {
        boolean r = Build.VERSION.SDK_INT >= 30;
        if ("ok".equals(kind)) return r ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
        if ("pay".equals(kind)) return r ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.CONTEXT_CLICK;
        if ("err".equals(kind)) return r ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
        return -1;
    }

    /** Ponte com o app: recebe o resumo do widget (só com a opção ligada em Perfil; vazio apaga) e pede retorno de toque. */
    class Bridge {
        /** Sem permissão VIBRATE: performHapticFeedback respeita o ajuste de toque do sistema. */
        @JavascriptInterface
        public void tap(String kind) {
            final int k = hapticFor(kind);
            if (k >= 0) runOnUiThread(() -> web.performHapticFeedback(k)); // a ponte roda fora da thread da UI
        }


        @JavascriptInterface
        public void update(String json) {
            if (json != null && json.length() > 8192) return; // o resumo tem poucas centenas de bytes: ignora lixo
            getSharedPreferences("w", MODE_PRIVATE).edit().putString("s", json == null ? "" : json).apply();
            try {
                Widget.refresh(getApplicationContext());
            } catch (RuntimeException e) {
                // um widget que falha ao desenhar não pode derrubar o app
            }
        }
    }
}
