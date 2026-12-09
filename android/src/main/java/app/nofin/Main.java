package app.nofin;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        // Sem captura de tela e sem prévia do saldo na lista de apps recentes.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        web = new WebView(this);
        web.setFitsSystemWindows(true);
        if (Build.VERSION.SDK_INT >= 30) // Android 15 desenha atrás das barras: afasta o app da barra de status e da de navegação
            web.setOnApplyWindowInsetsListener((v, in) -> {
                android.graphics.Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100)); // respeita o tamanho de fonte do sistema
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true; // nunca sai do app para outra página
            }
        });
        setContentView(web);
        if (saved == null) web.loadUrl("file:///android_asset/index.html");
        else web.restoreState(saved);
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
}
