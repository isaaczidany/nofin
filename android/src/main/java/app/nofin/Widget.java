package app.nofin;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Widget redimensionável, de 1x1 a 6x4. {@link #plan} decide, para cada tamanho em dp, o que aparece
 * (a mesma função foi portada para Python em widget-sim/plan.py, que gera a tabela e as maquetes).
 */
public class Widget extends AppWidgetProvider {
    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) safeDraw(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) safeDraw(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        safeDraw(c, m, id); // chamado quando a pessoa redimensiona
    }

    private static PendingIntent open(Context c, String a, int req) {
        Intent i = new Intent(c, Main.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (a != null) i.putExtra("a", a);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Textos já escolhidos (pt ou en) que vêm do app. */
    static final class Txt {
        boolean off, stale;
        String lbl = "", cur = "", num = "", sub = "", ssub = "", day = "", sday = "", bl = "", none = "", stale1 = "", stale2 = "";
        boolean neg;
        String[][] bills; // {dia, nome, valor, atrasada ("1"/"0")}; null se não há lista
    }

    /** Resultado de plan(): tudo que o desenho precisa saber. Alturas e larguras em dp. */
    static final class Plan {
        boolean row, lbl, cur, val = true, ring, add, top, dim, dash;
        String sub, day, msg, num;
        int valSp = 24, hp = 12, pt = 12, pb = 12, bills, msgLines = 1;
    }

    private static final float CW = 0.6f; // avanço da fonte monospace, em em
    private static final int LBL_SP = 11, CUR_SP = 12, ADD_H = 44, ROW_H = 18;

    private static boolean fits(String s, float sp, float avail, float fs) {
        return s != null && s.length() * CW * sp * fs <= avail + 0.01f;
    }

    private static String pick(String full, String shortS, float avail, float fs) {
        if (fits(full, LBL_SP, avail, fs)) return full;
        if (fits(shortS, LBL_SP, avail, fs)) return shortS;
        return null;
    }

    static Plan plan(int w, int h, float fs, Txt t, String brand, String offMsg, String offShort) {
        Plan p = new Plan();
        p.hp = w < 130 ? 8 : 12;
        int vp = h < 56 ? 3 : h < 72 ? 6 : h < 84 ? 8 : 12;
        p.row = w >= 180;
        p.pt = p.pb = vp;
        float avW = w - 2 * p.hp, lh = 14 * fs;
        if (t.off) { // desligado no app: só a marca e um aviso curto
            p.val = false;
            float left = h - 2 * vp;
            if (fits(brand, LBL_SP, avW, fs) && left >= lh) { p.lbl = true; left -= lh; }
            int cpl = Math.max(1, (int) (avW / (6.6f * fs))), lines = (int) (left / (15 * fs));
            if (lines >= (offMsg.length() + cpl - 1) / cpl) p.msg = offMsg;
            else if (lines >= 1) p.msg = offShort;
            p.msgLines = Math.max(1, lines);
            return p;
        }
        boolean stale = t.stale;
        boolean ringSide = !stale && p.row && w >= 230 && h - 2 * vp >= 38;
        boolean addTop = !p.row && w >= 100;
        float txW = avW - (ringSide ? 66 : 0) - (p.row ? 52 : 0);
        float curW = !t.cur.isEmpty() && w >= 110 ? t.cur.length() * CW * CUR_SP * fs + 3 : 0;
        p.cur = curW > 0;
        int mx = p.row ? 28 : 30;
        if (p.row && w >= 300 && h >= 130) mx = 34;
        if (p.row && w >= 400 && h >= 180) mx = 40;
        int spW = t.num.isEmpty() ? mx : Math.min(mx, (int) ((txW - curW) / (t.num.length() * CW * fs)));
        String sub = pick(stale ? t.stale1 : t.sub, stale ? t.stale2 : t.ssub, txW, fs);
        boolean lblOk = fits(t.lbl, LBL_SP, txW, fs);
        float topH = addTop ? ADD_H : 0;
        int pt = vp, pb = vp;
        if (addTop) { pt = 4; pb = 10; }
        float avH = h - pt - pb;
        if (addTop && avH < topH + (lblOk ? lh : 0) + 1.2f * 14 * fs) { topH = 0; pt = pb = vp; avH = h - 2 * vp; }
        float room = avH - topH - (lblOk ? lh : 0);
        p.num = t.num;
        if (!t.num.isEmpty() && (txW - curW) < t.num.length() * CW * 10 * fs) p.num = compact(t.num); // 1x1 estreito: 12.345 vira 12k
        if (!p.num.equals(t.num)) spW = Math.min(mx, (int) ((txW - curW) / (p.num.length() * CW * fs)));
        int sp = Math.min(spW, (int) ((room - (sub != null ? lh : 0)) / 1.2f / fs + 0.01f));
        if (sp < Math.min(spW, 18)) sp = Math.min(spW, (int) (room / 1.2f / fs + 0.01f)); // sem espaço: o valor vence o "dias restantes"
        sp = Math.max(10, sp);
        p.valSp = sp;
        float left = avH - 1.2f * sp * fs;
        if (lblOk && left >= lh - 0.01f) { p.lbl = true; left -= lh; }
        p.top = topH > 0;
        if (p.top && left >= -0.01f) { p.add = true; left -= topH; }
        if (p.row) p.add = true;
        if (p.top) p.ring = !stale && avW >= 48 + ADD_H;
        if (ringSide) p.ring = true;
        if (sub != null && left >= lh - 0.01f) { p.sub = sub; left -= lh; }
        if (!t.day.isEmpty() && !stale && p.sub != null && left >= lh - 0.01f) {
            p.day = pick(t.day, t.sday, txW, fs);
            if (p.day != null) left -= lh;
        }
        p.dim = stale;
        p.dash = stale && p.sub == null; // não mostra o valor do mês passado sem o aviso
        if (p.row && !stale && t.bills != null) {
            float main = Math.max(Math.max(avH - left, ADD_H), p.ring ? 50 : 0);
            int rows = (int) ((avH - main - 10 - lh) / (ROW_H * fs));
            p.bills = Math.max(0, Math.min(3, Math.min(rows, Math.max(1, t.bills.length))));
            if (p.bills > 0) left = avH - main - 10 - lh - p.bills * ROW_H * fs;
        }
        if (!p.top && left > 0) { pt += (int) (left / 2); pb += (int) (left / 2); } // centraliza na vertical
        p.pt = pt;
        p.pb = pb;
        return p;
    }

    /** "−12.345" vira "−12k" e "1.234.567" vira "1M"; qualquer outro formato fica como está. */
    static String compact(String n) {
        java.util.regex.Matcher k = java.util.regex.Pattern.compile("^(−?\\d{1,3})[.,]\\d{3}$").matcher(n);
        if (k.matches()) return k.group(1) + "k";
        java.util.regex.Matcher mm = java.util.regex.Pattern.compile("^(−?\\d{1,3})[.,]\\d{3}[.,]\\d{3}$").matcher(n);
        return mm.matches() ? mm.group(1) + "M" : n;
    }

    private static void vis(RemoteViews v, int id, boolean on) {
        v.setViewVisibility(id, on ? View.VISIBLE : View.GONE);
    }

    private static int px(Context c, float dp) {
        return Math.round(dp * c.getResources().getDisplayMetrics().density);
    }

    /** Tamanho atual em dp: em pé vale (largura mínima, altura máxima); deitado, (largura máxima, altura mínima). */
    private static int[] size(Context c, Bundle o) {
        boolean land = c.getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        int w = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        int h = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        return new int[]{w > 0 ? w : 110, h > 0 ? h : 110};
    }

    /** Se algo no resumo vier torto, o widget mostra o estado "desligado" em vez de ficar em branco. */
    private static void safeDraw(Context c, AppWidgetManager m, int id) {
        try {
            draw(c, m, id);
        } catch (RuntimeException e) {
            c.getSharedPreferences("w", Context.MODE_PRIVATE).edit().remove("s").apply();
            draw(c, m, id);
        }
    }

    static void draw(Context c, AppWidgetManager m, int id) {
        int[] sz = size(c, m.getAppWidgetOptions(id));
        float fs = Math.max(0.8f, Math.min(2f, c.getResources().getConfiguration().fontScale));
        JSONObject j = null;
        try {
            String s = c.getSharedPreferences("w", Context.MODE_PRIVATE).getString("s", "");
            if (!s.isEmpty()) j = new JSONObject(s);
        } catch (Exception e) {
            j = null;
        }
        Txt t = new Txt();
        t.off = j == null;
        if (j != null) {
            t.stale = !new SimpleDateFormat("yyyy-MM", Locale.US).format(new Date()).equals(j.optString("m"));
            t.lbl = j.optString("lbl");
            String val = j.optString("val");
            t.num = j.optString("num", val); // versões antigas do app mandam só "val"
            t.cur = j.has("num") ? j.optString("cur") : "";
            t.neg = j.optBoolean("neg");
            t.sub = j.optString("sub");
            t.ssub = j.optString("ss", t.sub);
            t.day = j.optString("day");
            t.sday = j.optString("ds", t.day);
            t.bl = j.optString("bl");
            t.none = j.optString("none");
            t.stale1 = j.optString("stale");
            t.stale2 = j.optString("sts", t.stale1);
            JSONArray b = j.optJSONArray("bills");
            if (b != null) {
                int n = Math.min(b.length(), 3);
                t.bills = new String[n][];
                for (int i = 0; i < n; i++) {
                    JSONObject x = b.optJSONObject(i);
                    if (x == null) x = new JSONObject();
                    t.bills[i] = new String[]{x.optString("d"), x.optString("n"), x.optString("v"), x.optBoolean("late") ? "1" : "0"};
                }
            }
        }
        String brand = "NØ·FIN";
        Plan p = plan(sz[0], sz[1], fs, t, brand, c.getString(R.string.w_off), c.getString(R.string.w_off_short));
        RemoteViews v = new RemoteViews(c.getPackageName(), p.row ? R.layout.widget_row : R.layout.widget_col);
        int root = android.R.id.background;
        v.setOnClickPendingIntent(root, open(c, null, 0));
        v.setOnClickPendingIntent(R.id.add, open(c, "tx", 1));
        v.setViewPadding(root, px(c, p.hp), px(c, p.pt), px(c, p.hp), px(c, p.pb));
        vis(v, R.id.add, p.add);
        vis(v, R.id.ring, p.ring);
        if (!p.row) vis(v, R.id.top, p.top);
        vis(v, R.id.lbl, p.lbl);
        vis(v, R.id.valrow, p.val);
        vis(v, R.id.cur, p.cur);
        vis(v, R.id.sub, p.sub != null);
        vis(v, R.id.day, p.day != null);
        vis(v, R.id.msg, p.msg != null);
        vis(v, R.id.bills, p.bills > 0);
        if (p.lbl) v.setTextViewText(R.id.lbl, t.off ? brand : t.lbl);
        if (p.msg != null) {
            v.setTextViewText(R.id.msg, p.msg);
            v.setInt(R.id.msg, "setMaxLines", p.msgLines);
        }
        if (t.off) {
            v.setContentDescription(root, brand + ". " + c.getString(R.string.w_off));
            m.updateAppWidget(id, v);
            return;
        }
        v.setTextViewText(R.id.val, p.dash ? "—" : p.num);
        v.setTextViewTextSize(R.id.val, TypedValue.COMPLEX_UNIT_SP, p.valSp);
        v.setBoolean(R.id.val, "setEnabled", !t.neg || p.dim);
        if (p.dim) v.setTextColor(R.id.val, c.getColor(R.color.w_mut)); // desatualizado: valor apagado
        v.setBoolean(R.id.cur, "setEnabled", !t.neg || p.dim);
        if (p.cur) {
            v.setTextViewText(R.id.cur, t.cur);
            if (p.dim) v.setTextColor(R.id.cur, c.getColor(R.color.w_mut));
        }
        if (p.sub != null) v.setTextViewText(R.id.sub, p.sub);
        if (p.day != null) v.setTextViewText(R.id.day, p.day);
        if (p.ring) {
            boolean night = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
            v.setImageViewBitmap(R.id.ring, ring(j.optDouble("f", 0), j.optInt("st", 1), night));
        }
        if (p.bills > 0) {
            v.setTextViewText(R.id.bl, t.bl);
            int[][] ids = {{R.id.r1, R.id.r1d, R.id.r1n, R.id.r1v}, {R.id.r2, R.id.r2d, R.id.r2n, R.id.r2v}, {R.id.r3, R.id.r3d, R.id.r3n, R.id.r3v}};
            for (int i = 0; i < 3; i++) {
                boolean on = i < p.bills;
                vis(v, ids[i][0], on);
                if (!on) continue;
                boolean none = t.bills.length == 0; // lista vazia: uma linha "Nenhuma conta pendente"
                String[] x = none ? new String[]{"", t.none, "", "0"} : t.bills[i];
                for (int k = 1; k < 4; k++) {
                    v.setTextViewText(ids[i][k], x[k - 1]);
                    v.setBoolean(ids[i][k], "setEnabled", !"1".equals(x[3]));
                }
            }
        }
        String desc = t.lbl + " " + (t.cur.isEmpty() ? "" : t.cur + " ") + t.num + (t.stale ? ". " + t.stale1 : ". " + t.sub + (t.day.isEmpty() ? "" : ", " + t.day));
        v.setContentDescription(root, desc);
        m.updateAppWidget(id, v);
    }

    // o anel de pontos com o gato, igual ao do app
    private static final String[] HD = {".#.........#.", ".##.......##.", ".###.....###.", ".###########.", ".###########.", ".###########.", ".###########.", ".###########.", "..#########..", "...#######..."};
    private static final int[][][] EYES = {{{4, 3}, {5, 2}, {5, 4}}, {{4, 3}, {5, 3}}, {{4, 2}, {4, 3}, {4, 4}, {5, 2}, {5, 3}, {5, 4}}, {{3, 2}, {3, 3}, {3, 4}, {4, 2}, {4, 3}, {4, 4}, {5, 2}, {5, 3}, {5, 4}}, {}};
    private static final int[][][] MOUTH = {{{6, 5}, {7, 6}}, {{6, 5}, {7, 6}}, {{7, 5}, {7, 6}}, {{7, 6}, {8, 6}}, {{7, 4}, {8, 5}, {7, 6}}};
    private static final int[][] PUPIL = {{5, 3}}, RED3 = {{4, 3}}, RED4 = {{3, 2}, {3, 4}, {4, 3}, {5, 2}, {5, 4}};

    private static boolean in(int[][] l, int r, int c) {
        for (int[] p : l) if (p[0] == r && (p[1] == c || 12 - p[1] == c)) return true;
        return false;
    }

    static Bitmap ring(double f, int st, boolean night) {
        st = Math.max(0, Math.min(4, st));
        int ink = night ? 0xFFE8E8E6 : 0xFF0A0A0A, line = night ? 0xFF2B2B2B : 0xFFD2D2CE, red = night ? 0xFFE5333A : 0xFFD71921; // iguais a w_ink, w_line e w_dot_red
        Bitmap b = Bitmap.createBitmap(300, 270, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        long lit = Math.round(f * 48);
        for (int i = 0; i < 48; i++) {
            double a = Math.toRadians(135 + 270.0 * i / 47);
            p.setColor(i < lit ? (st >= 3 ? red : ink) : line);
            k.drawCircle((float) (150 + 125 * Math.cos(a)), (float) (150 + 125 * Math.sin(a)), 6f, p);
        }
        for (int r = 0; r < 10; r++)
            for (int c = 0; c < 13; c++) {
                boolean head = HD[r].charAt(c) == '#', off = in(EYES[st], r, c) || in(MOUTH[st], r, c), pupil = st == 2 && in(PUPIL, r, c);
                boolean drop = st > 1 && (r == 2 || r == 3) && (c == 12 || (st == 3 && c == 0));
                boolean hot = drop || (st == 3 && in(RED3, r, c)) || (st == 4 && in(RED4, r, c));
                int col = hot ? red : head && (!off || pupil) ? ink : head ? line : 0;
                if (col == 0) continue;
                p.setColor(col);
                k.drawCircle(84 + c * 11, 97 + r * 11, 3.8f, p);
            }
        return b;
    }
}
