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
        String lbl = "", ls = "", cur = "", num = "", sub = "", ssub = "", day = "", sday = "", bl = "", none = "", stale1 = "", stale2 = "";
        boolean neg;
        String[][] bills; // {dia, nome, valor, atrasada ("1"/"0")}; null se não há lista
    }

    /** Textos do próprio widget (strings.xml). */
    static final class Fixed {
        String brand = "NØ·FIN", offMsg = "", offShort = "", offTiny = "", open = "";
    }

    /** Resultado de plan(): tudo que o desenho precisa saber. Alturas e larguras em dp. */
    static final class Plan {
        static final int COL = 0, ROW = 1, TALL = 2;
        int layout;
        boolean cur, val = true, add, top;
        String lbl, sub, day, msg, num;
        int curSp = 12, valSp = 24, hp = 12, pt = 12, pb = 12, bills, msgLines = 1, ringW, ringH, topH;
        boolean ring() { return ringW > 0; }
    }

    private static final double CW = 0.6; // avanço da fonte monospace, em em
    private static final int LBL_SP = 11, ADD_H = 44, RING_MAX = 112;
    private static final double ROW_H = 18;

    private static boolean fits(String s, double sp, double avail, double fs) {
        return s != null && !s.isEmpty() && s.length() * CW * sp * fs <= avail + 0.01;
    }

    private static String pick(String full, String shortS, double avail, double fs) {
        if (fits(full, LBL_SP, avail, fs)) return full;
        if (fits(shortS, LBL_SP, avail, fs)) return shortS;
        return null;
    }

    private static double tw(String s, double sp, double fs) {
        return s == null ? 0 : s.length() * CW * sp * fs;
    }

    /** Linhas para quebrar s por palavras em cpl caracteres; 99 se alguma palavra não cabe. */
    static int wrapLines(String s, int cpl) {
        int n = 1, cur = 0;
        for (String wd : s.trim().split("\\s+")) {
            if (wd.isEmpty()) continue;
            if (wd.length() > cpl) return 99;
            if (cur == 0) cur = wd.length();
            else if (cur + 1 + wd.length() <= cpl) cur += 1 + wd.length();
            else { n++; cur = wd.length(); }
        }
        return n;
    }

    static Plan plan(int w, int h, double fs, Txt t, Fixed f) {
        Plan p = new Plan();
        p.hp = w < 80 ? 6 : w < 130 ? 8 : 12;
        int vp = h < 84 ? ((w >= 180 && h < 56) ? 3 : 6) : 12; // 3x1 e 4x1: o botão de 44 dp só cabe com 3
        p.layout = w < 180 ? Plan.COL : (w < 300 && h >= 190) ? Plan.TALL : Plan.ROW;
        p.pt = p.pb = vp;
        double avW = w - 2.0 * p.hp, lh = 14 * fs;
        if (t.off || t.stale) { // sem valor: desligado no app, ou mês virou e o número antigo não vale mais
            p.val = false;
            String[] msgs = t.off ? new String[]{f.offMsg, f.offShort, f.offTiny} : new String[]{t.stale1, t.stale2, f.open};
            boolean brandOk = fits(f.brand, LBL_SP, avW, fs);
            int cpl = Math.max(1, (int) (avW / (6.6 * fs)));
            String chosen = null;
            boolean wb = false;
            for (int k = 0; k < (brandOk ? 2 : 1) && chosen == null; k++) {
                boolean withBrand = brandOk && k == 0;
                int lines = (int) ((h - 2.0 * vp - (withBrand ? lh : 0)) / (15 * fs));
                for (String m : msgs) if (chosen == null && m != null && !m.isEmpty() && wrapLines(m, cpl) <= lines) chosen = m;
                if (chosen != null) wb = withBrand;
            }
            if (chosen == null) wb = brandOk && h - 2.0 * vp >= lh;
            if (wb) p.lbl = f.brand;
            p.msg = chosen;
            p.msgLines = chosen != null ? wrapLines(chosen, cpl) : 1;
            double free = h - 2.0 * vp - ((wb ? lh : 0) + (chosen != null ? 15 * fs * p.msgLines : 0));
            if (free > 0) { p.pt += (int) (free / 2); p.pb += (int) (free / 2); } // centraliza na vertical
            return p;
        }
        boolean row = p.layout == Plan.ROW, tall = p.layout == Plan.TALL;
        boolean ringSide = row && w >= 230 && h - 2.0 * vp >= 38;
        boolean addTop = p.layout == Plan.COL && w >= 100;
        double txW = avW - (ringSide ? 66 : 0) - (row ? 52 : 0);
        p.curSp = w >= 110 ? 12 : 10;
        double curW = !t.cur.isEmpty() ? t.cur.length() * CW * p.curSp * fs + 3 : 0;
        p.cur = curW > 0;
        int mx = p.layout == Plan.COL ? 30 : tall ? 34 : 28;
        if (row && w >= 300 && h >= 130) mx = 34;
        if (row && w >= 400 && h >= 180) mx = 40;
        String num = t.num;
        if (!num.isEmpty() && (txW - curW) < num.length() * CW * 12 * fs) num = compact(num); // 1x1: 12.345 vira 12k
        p.num = num;
        int spW = num.isEmpty() ? mx : Math.min(mx, (int) ((txW - curW) / (num.length() * CW * fs)));
        String sub = pick(t.sub, t.ssub, txW, fs);
        String lbl = pick(t.lbl, t.ls, txW, fs);
        double topH = addTop || tall ? ADD_H : 0;
        int pt = vp, pb = vp;
        if (topH > 0) { pt = 4; pb = 10; }
        double avH = h - pt - pb;
        if (topH > 0 && avH < topH + (lbl != null ? lh : 0) + 1.2 * 14 * fs) { topH = 0; pt = pb = vp; avH = h - 2.0 * vp; }
        double room = avH - topH - (lbl != null ? lh : 0);
        int sp = Math.min(spW, (int) ((room - (sub != null ? lh : 0)) / 1.2 / fs + 0.01));
        if (sp < Math.min(spW, 18)) sp = Math.min(spW, (int) (room / 1.2 / fs + 0.01)); // sem espaço: o valor vence o "dias restantes"
        sp = Math.max(10, sp);
        p.valSp = sp;
        double left = avH - 1.2 * sp * fs;
        if (lbl != null && left >= lh - 0.01) { p.lbl = lbl; left -= lh; }
        p.top = topH > 0;
        if (topH > 0 && left >= -0.01) { p.add = true; left -= topH; }
        if (row) p.add = true;
        boolean ring = ringSide || (p.top && avW >= 48 + ADD_H);
        if (sub != null && left >= lh - 0.01) { p.sub = sub; left -= lh; }
        if (!t.day.isEmpty() && p.sub != null && left >= lh - 0.01) {
            p.day = pick(t.day, t.sday, txW, fs);
            if (p.day != null) left -= lh;
        }
        boolean billsOn = (row || tall) && t.bills != null;
        int cnt = billsOn ? Math.max(1, t.bills.length) : 0, nb = 0;
        double main0, avail;
        int rh0 = Math.min(50, (int) avH), rw0 = (int) (rh0 * 300 / 270.0);
        if (row) {
            main0 = Math.max(Math.max(avH - left, ADD_H), ring ? rh0 : 0);
            avail = avH - main0;
        } else {
            main0 = avH - left; // alto: já inclui a linha do topo
            avail = left;
        }
        if (billsOn) {
            int rows = (int) ((avail - 10 - lh) / (ROW_H * fs));
            nb = Math.max(0, Math.min(3, Math.min(rows, cnt)));
        }
        double free = avail - (nb > 0 ? 10 + lh + nb * ROW_H * fs : 0);
        if (ring) { // o anel cresce com o espaço que sobra, até RING_MAX e até a largura que o texto deixa
            if (row) {
                double need = Math.max(Math.max(curW + tw(num, sp, fs), tw(p.sub, LBL_SP, fs)), Math.max(tw(p.lbl, LBL_SP, fs), tw(p.day, LBL_SP, fs)));
                int capW = Math.max(rw0, (int) (avW - 10 - 52 - need));
                int rh = Math.min(RING_MAX, (int) (main0 + free));
                int rw = Math.min((int) (rh * 300 / 270.0), capW);
                rh = (int) (rw * 270 / 300.0);
                p.ringW = Math.max(rw, rw0);
                p.ringH = Math.max(rh, rh0);
                double main = Math.max(main0, p.ringH);
                free -= main - main0;
            } else if (tall) {
                int capH = (int) ((avW - 6 - ADD_H) * 270 / 300.0);
                int th = (int) Math.max(ADD_H, Math.min(Math.min(RING_MAX, capH), (int) (topH + free)));
                free -= th - topH;
                topH = th;
                p.ringH = th;
                p.ringW = (int) (th * 300 / 270.0);
            } else {
                p.ringW = 48;
                p.ringH = 43;
            }
        }
        p.topH = (int) topH;
        if (billsOn && nb > 0) { // sobrou ainda? mais contas, até 5
            int more = Math.max(0, Math.min(5, Math.min(cnt, nb + (int) (free / (ROW_H * fs)))) - nb);
            nb += more;
            free -= more * ROW_H * fs;
        }
        p.bills = nb;
        if (free > 0) { pt += (int) (free / 2); pb += (int) (free / 2); } // centraliza na vertical
        p.pt = pt;
        p.pb = pb;
        return p;
    }

    static final String HIDDEN = "••••";

    /** 7 caracteres na largura que "R$" mais 4 pontos ocupariam, entre 10 e 24 sp. */
    static int hiddenSp(int valSp, int curSp) {
        return Math.max(10, Math.min(24, (2 * curSp + 4 * valSp) / 7));
    }

    /** Modo discreto: nenhum valor em dinheiro aparece (nem o sinal); anel e porcentagem continuam. */
    static void discreet(Txt t) {
        String money = "R\\$ " + HIDDEN, any = "−?R\\$[\\s\u00a0]*[0-9.,]+";
        if (!t.cur.isEmpty()) t.num = HIDDEN; // sem limite o "—" fica
        t.neg = false;
        t.day = t.day.replaceAll(any, money);
        t.sday = t.sday.replaceAll(any, money);
        if (t.bills != null) for (String[] b : t.bills) b[2] = "R$ " + HIDDEN;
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
            t.ls = j.optString("ls", "");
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
                int n = Math.min(b.length(), 5);
                t.bills = new String[n][];
                for (int i = 0; i < n; i++) {
                    JSONObject x = b.optJSONObject(i);
                    if (x == null) x = new JSONObject();
                    t.bills[i] = new String[]{x.optString("d"), x.optString("n"), x.optString("v"), x.optBoolean("late") ? "1" : "0"};
                }
            }
            if (j.optBoolean("disc")) discreet(t);
        }
        Fixed f = new Fixed();
        f.offMsg = c.getString(R.string.w_off);
        f.offShort = c.getString(R.string.w_off_short);
        f.offTiny = c.getString(R.string.w_off_tiny);
        f.open = c.getString(R.string.w_open);
        Plan p = plan(sz[0], sz[1], fs, t, f);
        int lay = p.layout == Plan.ROW ? R.layout.widget_row : p.layout == Plan.TALL ? R.layout.widget_tall : R.layout.widget_col;
        RemoteViews v = new RemoteViews(c.getPackageName(), lay);
        int root = android.R.id.background;
        v.setOnClickPendingIntent(root, open(c, null, 0)); // tocar em qualquer parte abre o app (inclusive no aviso "Abra o app")
        v.setOnClickPendingIntent(R.id.add, open(c, "tx", 1));
        v.setViewPadding(root, px(c, p.hp), px(c, p.pt), px(c, p.hp), px(c, p.pb));
        vis(v, R.id.add, p.add);
        vis(v, R.id.ring, p.ring());
        if (p.layout != Plan.ROW) vis(v, R.id.top, p.top);
        vis(v, R.id.lbl, p.lbl != null);
        vis(v, R.id.valrow, p.val);
        vis(v, R.id.cur, p.cur);
        vis(v, R.id.sub, p.sub != null);
        vis(v, R.id.day, p.day != null);
        vis(v, R.id.msg, p.msg != null);
        vis(v, R.id.bills, p.bills > 0);
        if (p.lbl != null) v.setTextViewText(R.id.lbl, t.off || t.stale ? f.brand : p.lbl);
        if (p.msg != null) {
            v.setTextViewText(R.id.msg, p.msg);
            v.setInt(R.id.msg, "setMaxLines", p.msgLines);
        }
        if (t.off || t.stale) {
            v.setContentDescription(root, t.off ? f.brand + ". " + f.offMsg : f.brand + ". " + t.stale1);
            m.updateAppWidget(id, v);
            return;
        }
        v.setTextViewText(R.id.val, p.num);
        v.setTextViewTextSize(R.id.val, TypedValue.COMPLEX_UNIT_SP, p.valSp);
        v.setBoolean(R.id.val, "setEnabled", !t.neg);
        v.setBoolean(R.id.cur, "setEnabled", !t.neg);
        if (p.cur) {
            v.setTextViewText(R.id.cur, t.cur);
            v.setTextViewTextSize(R.id.cur, TypedValue.COMPLEX_UNIT_SP, p.curSp);
        }
        if (HIDDEN.equals(t.num)) { // "R$ ••••" num texto só: pontos grandes ficariam soltos acima do "R$" pequeno
            vis(v, R.id.cur, false);
            v.setTextViewText(R.id.val, "R$ " + HIDDEN);
            v.setTextViewTextSize(R.id.val, TypedValue.COMPLEX_UNIT_SP, hiddenSp(p.valSp, p.curSp));
        }
        if (p.sub != null) v.setTextViewText(R.id.sub, p.sub);
        if (p.day != null) v.setTextViewText(R.id.day, p.day);
        if (p.ring()) {
            boolean night = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
            v.setImageViewBitmap(R.id.ring, ring(j.optDouble("f", 0), j.optInt("st", 1), night, px(c, p.ringW), px(c, p.ringH)));
        }
        if (p.bills > 0) {
            v.setTextViewText(R.id.bl, t.bl);
            int[][] ids = {{R.id.r1, R.id.r1d, R.id.r1n, R.id.r1v}, {R.id.r2, R.id.r2d, R.id.r2n, R.id.r2v}, {R.id.r3, R.id.r3d, R.id.r3n, R.id.r3v},
                {R.id.r4, R.id.r4d, R.id.r4n, R.id.r4v}, {R.id.r5, R.id.r5d, R.id.r5n, R.id.r5v}};
            for (int i = 0; i < 5; i++) {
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

    static Bitmap ring(double f, int st, boolean night, int wPx, int hPx) {
        st = Math.max(0, Math.min(4, st));
        int ink = night ? 0xFFE8E8E6 : 0xFF0A0A0A, line = night ? 0xFF2B2B2B : 0xFFD2D2CE, red = night ? 0xFFE5333A : 0xFFD71921; // iguais a w_ink, w_line e w_dot_red
        Bitmap b = Bitmap.createBitmap(Math.max(1, wPx), Math.max(1, hPx), Bitmap.Config.ARGB_8888); // do tamanho exato que o layout mostra
        Canvas k = new Canvas(b);
        k.scale(Math.max(1, wPx) / 300f, Math.max(1, hPx) / 270f);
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
