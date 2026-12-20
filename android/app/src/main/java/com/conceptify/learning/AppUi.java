package com.conceptify.learning;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

final class AppUi {
    static final int BG = Color.rgb(5, 13, 26);
    static final int CARD = Color.rgb(13, 31, 50);
    static final int CARD_LIGHT = Color.rgb(17, 42, 65);
    static final int CYAN = Color.rgb(0, 229, 255);
    static final int BLUE = Color.rgb(37, 99, 235);
    static final int TEXT = Color.rgb(238, 248, 255);
    static final int MUTED = Color.rgb(148, 163, 184);
    static final int GREEN = Color.rgb(16, 185, 129);
    static final int AMBER = Color.rgb(245, 158, 11);
    static final int RED = Color.rgb(248, 113, 133);
    static final int BORDER = Color.rgb(33, 69, 96);

    private AppUi() { }

    static int dp(Context context, float value) {
        return Math.round(value * context.getResources().getDisplayMetrics().density);
    }

    static GradientDrawable rounded(Context context, int color, int border, float radius) {
        GradientDrawable result = new GradientDrawable();
        result.setColor(color);
        result.setCornerRadius(dp(context, radius));
        if (border != Color.TRANSPARENT) result.setStroke(dp(context, 1), border);
        return result;
    }

    static GradientDrawable gradient(Context context, int first, int second, float radius) {
        GradientDrawable result = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{first, second});
        result.setCornerRadius(dp(context, radius));
        result.setStroke(dp(context, 1), 0x5536DDF4);
        return result;
    }

    static TextView text(Context context, String value, float size, int color, boolean bold) {
        TextView view = new TextView(context);
        view.setText(value == null ? "" : value);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setGravity(Gravity.CENTER_VERTICAL);
        view.setLineSpacing(dp(context, 3), 1.0f);
        view.setIncludeFontPadding(false);
        if (android.os.Build.VERSION.SDK_INT >= 23) {
            view.setBreakStrategy(android.text.Layout.BREAK_STRATEGY_HIGH_QUALITY);
            view.setHyphenationFrequency(android.text.Layout.HYPHENATION_FREQUENCY_NORMAL);
        }
        view.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        return view;
    }

    static TextView eyebrow(Context context, String value) {
        TextView view = text(context, value.toUpperCase(java.util.Locale.ROOT), 10, CYAN, true);
        view.setLetterSpacing(0.12f);
        return view;
    }

    static Button button(Context context, String value, boolean primary) {
        Button view = new Button(context);
        view.setText(value);
        view.setAllCaps(false);
        view.setTextSize(13);
        view.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        view.setTextColor(primary ? BG : TEXT);
        view.setMinHeight(dp(context, 48));
        view.setMinWidth(0);
        view.setMaxLines(2);
        view.setGravity(Gravity.CENTER);
        view.setIncludeFontPadding(false);
        view.setPadding(dp(context, 16), dp(context, 8), dp(context, 16), dp(context, 8));
        view.setBackground(primary
                ? gradient(context, CYAN, BLUE, 14)
                : rounded(context, CARD_LIGHT, BORDER, 14));
        return view;
    }

    static LinearLayout column(Context context) {
        LinearLayout view = new LinearLayout(context);
        view.setOrientation(LinearLayout.VERTICAL);
        return view;
    }

    static LinearLayout row(Context context) {
        LinearLayout view = new LinearLayout(context);
        view.setOrientation(LinearLayout.HORIZONTAL);
        view.setGravity(Gravity.CENTER_VERTICAL);
        return view;
    }

    static LinearLayout card(Context context) {
        LinearLayout view = column(context);
        view.setPadding(dp(context, 16), dp(context, 15), dp(context, 16), dp(context, 15));
        view.setBackground(rounded(context, CARD, BORDER, 19));
        view.setClipChildren(false);
        view.setClipToPadding(false);
        view.setElevation(dp(context, 2));
        return view;
    }

    static LinearLayout hero(Context context) {
        LinearLayout view = column(context);
        view.setPadding(dp(context, 19), dp(context, 18), dp(context, 19), dp(context, 18));
        view.setBackground(gradient(context, Color.rgb(15, 62, 86), Color.rgb(15, 35, 65), 22));
        return view;
    }

    static void addWrap(LinearLayout parent, View child, int bottomMargin, Context context) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        params.bottomMargin = dp(context, bottomMargin);
        parent.addView(child, params);
    }

    static void addWeighted(LinearLayout parent, View child, float weight) {
        parent.addView(child, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, weight));
    }

    static TextView label(Context context, String value) {
        TextView view = text(context, value, 12, MUTED, true);
        view.setPadding(0, dp(context, 4), 0, dp(context, 5));
        return view;
    }

    static void space(LinearLayout parent, Context context, int height) {
        View spacer = new View(context);
        parent.addView(spacer, new LinearLayout.LayoutParams(1, dp(context, height)));
    }
}
