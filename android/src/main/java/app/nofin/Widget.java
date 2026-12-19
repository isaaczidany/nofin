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

/** Widget redimensionável: de 1x1 a 4x3, mostra mais ou menos coisas conforme o espaço. */
public class Widget extends AppWidgetProvider {
    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) draw(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) draw(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        draw(c, m, id); // chamado quando a pessoa redimensiona
    }

    private static PendingIntent open(Context c, String a, int req) {
        Intent i = new Intent(c, Main.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (a != null) i.putExtra("a", a);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static void draw(Context c, AppWidgetManager m, int id) {
        Bundle o = m.getAppWidgetOptions(id);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 180);
        boolean night = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int ink = night ? 0xFFE8E8E6 : 0xFF0A0A0A, red = night ? 0xFFFF5A61 : 0xFFB3121A;
        boolean small = w < 110 || h < 70, ring = w >= 200 && h >= 80, wide = w >= 250;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setOnClickPendingIntent(R.id.root, open(c, null, 0));
        v.setOnClickPendingIntent(R.id.add, open(c, "tx", 1));
        JSONObject j = null;
        try {
            String s = c.getSharedPreferences("w", Context.MODE_PRIVATE).getString("s", "");
            if (!s.isEmpty()) j = new JSONObject(s);
        } catch (Exception e) {
            j = null;
        }
        if (j == null) { // resumo desligado no app: não mostra nenhum valor
            v.setTextViewText(R.id.lbl, "NØ·FIN");
            v.setTextViewText(R.id.val, c.getString(R.string.w_off));
            v.setTextColor(R.id.val, ink);
            v.setTextViewTextSize(R.id.val, TypedValue.COMPLEX_UNIT_SP, 13);
            for (int x : new int[]{R.id.ring, R.id.sub, R.id.day, R.id.add, R.id.bills}) v.setViewVisibility(x, View.GONE);
            m.updateAppWidget(id, v);
            return;
        }
        boolean stale = !new SimpleDateFormat("yyyy-MM", Locale.US).format(new Date()).equals(j.optString("m"));
        String day = j.optString("day");
        v.setTextViewText(R.id.lbl, j.optString("lbl"));
        v.setTextViewText(R.id.val, j.optString("val"));
        v.setTextColor(R.id.val, j.optBoolean("neg") ? red : ink);
        v.setTextViewTextSize(R.id.val, TypedValue.COMPLEX_UNIT_SP, small ? 18 : wide ? 30 : 24);
        v.setTextViewText(R.id.sub, stale ? j.optString("stale") : j.optString("sub"));
        v.setTextViewText(R.id.day, day);
        v.setViewVisibility(R.id.sub, small ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.day, small || h < 100 || stale || day.isEmpty() ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.ring, ring ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.add, wide ? View.VISIBLE : View.GONE);
        if (ring) v.setImageViewBitmap(R.id.ring, ring(j.optDouble("f", 0), j.optInt("st", 1), night));
        JSONArray b = stale ? null : j.optJSONArray("bills");
        int n = b == null ? 0 : Math.min(b.length(), Math.max(0, (h - 120) / 24));
        v.setViewVisibility(R.id.bills, h >= 150 && !small && !stale ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.bl, b != null && b.length() == 0 ? j.optString("none") : j.optString("bl"));
        int[] rows = {R.id.b1, R.id.b2, R.id.b3};
        for (int i = 0; i < rows.length; i++) {
            JSONObject x = i < n ? b.optJSONObject(i) : null;
            v.setViewVisibility(rows[i], x == null ? View.GONE : View.VISIBLE);
            if (x == null) continue;
            v.setTextViewText(rows[i], x.optString("d") + "  " + x.optString("n") + "  " + x.optString("v"));
            v.setTextColor(rows[i], x.optBoolean("late") ? red : ink);
        }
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
        int ink = night ? 0xFFE8E8E6 : 0xFF0A0A0A, line = night ? 0xFF2B2B2B : 0xFFD2D2CE, red = night ? 0xFFE5333A : 0xFFD71921;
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
