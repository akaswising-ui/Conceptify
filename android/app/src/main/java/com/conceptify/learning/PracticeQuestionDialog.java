package com.conceptify.learning;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

final class PracticeQuestionDialog extends Dialog {
    interface Listener {
        void onCorrect();
        void onFirstIncorrect();
        void onExit();
    }

    private final Activity activity;
    private final String[] options;
    private final int correctIndex;
    private final Listener listener;
    private final LinearLayout optionList;
    private final TextView feedback;
    private int selectedIndex = -1;
    private boolean incorrectAlreadyCounted;
    private boolean resolved;

    PracticeQuestionDialog(Activity activity, String courseTitle, String step,
                           String question, String[] options, int correctIndex, Listener listener) {
        super(activity);
        this.activity = activity;
        this.options = options == null ? new String[0] : options.clone();
        this.correctIndex = correctIndex;
        this.listener = listener;

        LinearLayout shell = AppUi.column(activity);
        shell.setPadding(AppUi.dp(activity, 18), AppUi.dp(activity, 16),
                AppUi.dp(activity, 18), AppUi.dp(activity, 16));
        shell.setBackground(AppUi.rounded(activity, AppUi.CARD, AppUi.BORDER, 22));

        LinearLayout heading = AppUi.row(activity);
        LinearLayout headingCopy = AppUi.column(activity);
        AppUi.addWrap(headingCopy, AppUi.eyebrow(activity, step), 4, activity);
        AppUi.addWrap(headingCopy, AppUi.text(activity, courseTitle, 18, AppUi.TEXT, true), 0, activity);
        heading.addView(headingCopy, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView close = AppUi.text(activity, "×", 28, AppUi.MUTED, false);
        close.setGravity(Gravity.CENTER);
        close.setOnClickListener(view -> exit());
        heading.addView(close, new LinearLayout.LayoutParams(AppUi.dp(activity, 38), AppUi.dp(activity, 42)));
        AppUi.addWrap(shell, heading, 12, activity);

        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(false);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setClipToPadding(false);
        LinearLayout body = AppUi.column(activity);
        body.setPadding(0, 0, 0, AppUi.dp(activity, 8));
        AppUi.addWrap(body, AppUi.text(activity, question, 16, AppUi.TEXT, true), 14, activity);
        optionList = AppUi.column(activity);
        renderOptions();
        AppUi.addWrap(body, optionList, 0, activity);
        scroll.addView(body, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        shell.addView(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        feedback = AppUi.text(activity, "Choose one answer, then check it.", 11, AppUi.MUTED, false);
        AppUi.addWrap(shell, feedback, 9, activity);
        Button check = AppUi.button(activity, "Check answer", true);
        AppUi.addWrap(shell, check, 0, activity);
        check.setOnClickListener(view -> checkAnswer());

        setContentView(shell);
        setCancelable(true);
        setOnCancelListener(dialog -> {
            if (!resolved) listener.onExit();
        });
    }

    private void renderOptions() {
        optionList.removeAllViews();
        for (int index = 0; index < options.length; index++) {
            final int optionIndex = index;
            boolean selected = selectedIndex == index;
            LinearLayout row = AppUi.row(activity);
            row.setPadding(AppUi.dp(activity, 13), AppUi.dp(activity, 13),
                    AppUi.dp(activity, 13), AppUi.dp(activity, 13));
            row.setMinimumHeight(AppUi.dp(activity, 52));
            row.setBackground(AppUi.rounded(activity,
                    selected ? 0xFF123A50 : AppUi.CARD_LIGHT,
                    selected ? AppUi.CYAN : AppUi.BORDER, 13));
            TextView marker = AppUi.text(activity,
                    String.valueOf((char) ('A' + index)), 12,
                    selected ? AppUi.CYAN : AppUi.MUTED, true);
            marker.setGravity(Gravity.CENTER);
            row.addView(marker, new LinearLayout.LayoutParams(AppUi.dp(activity, 24),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            TextView label = AppUi.text(activity, options[index], 13, AppUi.TEXT, selected);
            LinearLayout.LayoutParams labelParams = new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1);
            labelParams.leftMargin = AppUi.dp(activity, 9);
            row.addView(label, labelParams);
            row.setClickable(true);
            row.setOnClickListener(view -> {
                selectedIndex = optionIndex;
                feedback.setText("Selected option " + (char) ('A' + optionIndex) + ". Check your answer.");
                feedback.setTextColor(AppUi.MUTED);
                renderOptions();
            });
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            params.bottomMargin = AppUi.dp(activity, 8);
            optionList.addView(row, params);
        }
    }

    private void checkAnswer() {
        if (selectedIndex < 0) {
            Toast.makeText(activity, "Choose an answer first", Toast.LENGTH_SHORT).show();
            return;
        }
        if (selectedIndex == correctIndex) {
            resolved = true;
            feedback.setText("Correct. Well done.");
            feedback.setTextColor(AppUi.GREEN);
            dismiss();
            listener.onCorrect();
            return;
        }
        if (!incorrectAlreadyCounted) {
            incorrectAlreadyCounted = true;
            listener.onFirstIncorrect();
        }
        feedback.setText("Not quite. Review the question and try another option.");
        feedback.setTextColor(0xFFFF9AAD);
        selectedIndex = -1;
        renderOptions();
    }

    private void exit() {
        resolved = true;
        dismiss();
        listener.onExit();
    }

    @Override
    public void show() {
        super.show();
        Window window = getWindow();
        if (window != null) {
            int width = activity.getResources().getDisplayMetrics().widthPixels - AppUi.dp(activity, 28);
            int height = Math.round(activity.getResources().getDisplayMetrics().heightPixels * 0.78f);
            window.setBackgroundDrawableResource(android.R.color.transparent);
            window.setLayout(Math.min(width, AppUi.dp(activity, 500)), height);
            window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE
                    | WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN);
        }
    }
}
