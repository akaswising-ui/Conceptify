package com.conceptify.learning;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

final class SessionPlannerDialog extends Dialog {
    interface Listener {
        void onStart(Plan plan);
    }

    static final class Plan {
        final String id;
        final String title;
        final String topic;
        final String difficulty;
        final int durationMinutes;
        final String mode;
        final String courseId;

        Plan(Option option, String topic, String difficulty, int durationMinutes) {
            this.id = option.id;
            this.title = option.title;
            this.topic = topic;
            this.difficulty = difficulty;
            this.durationMinutes = durationMinutes;
            this.mode = option.mode;
            this.courseId = option.courseId;
        }

        JSONObject toJson() {
            JSONObject value = new JSONObject();
            try {
                value.put("id", id);
                value.put("title", title);
                value.put("topic", topic);
                value.put("difficulty", difficulty);
                value.put("plannedMinutes", durationMinutes);
                value.put("mode", mode);
                value.put("courseId", courseId);
                value.put("plannedAt", System.currentTimeMillis());
            } catch (org.json.JSONException ignored) { }
            return value;
        }
    }

    private static final class Option {
        final String id;
        final String title;
        final String description;
        final String mode;
        final String courseId;

        Option(String id, String title, String description, String mode, String courseId) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.mode = mode;
            this.courseId = courseId;
        }
    }

    private static final Option[] OPTIONS = {
            new Option("tutor", "AI Tutor Session", "Ask a question and work through it step by step.", "tutor", "ai"),
            new Option("math", "Mathematics Practice", "Revise a concept and solve focused questions.", "course", "math"),
            new Option("language", "Language Practice", "Practise beginner vocabulary and Hanzi.", "course", "chinese"),
            new Option("coding", "Coding Practice", "Explore Java, C++ and Rust concepts.", "course", "systems"),
            new Option("school", "School Board Study", "Choose a board, class, subject and chapter for revision.", "school", "math"),
            new Option("revision", "Revision Session", "Open notes, formulas and practice for a school subject.", "school", "math"),
            new Option("daily", "Daily Challenge", "Complete a short language practice activity.", "course", "chinese"),
            new Option("mock", "Mock Examination", "Start a school-board MCQ and practice session.", "school", "math")
    };

    private final Activity activity;
    private final Listener listener;
    private final LinearLayout optionList;
    private final TextView summary;
    private final EditText topicInput;
    private final Spinner difficultySpinner;
    private final Spinner durationSpinner;
    private int selectedOption = 0;

    SessionPlannerDialog(Activity activity, JSONObject previous, Listener listener) {
        super(activity);
        this.activity = activity;
        this.listener = listener;
        String previousId = previous == null ? "tutor" : previous.optString("id", "tutor");
        for (int index = 0; index < OPTIONS.length; index++) {
            if (OPTIONS[index].id.equals(previousId)) selectedOption = index;
        }

        LinearLayout shell = AppUi.column(activity);
        shell.setPadding(AppUi.dp(activity, 18), AppUi.dp(activity, 16),
                AppUi.dp(activity, 18), AppUi.dp(activity, 16));
        shell.setBackground(AppUi.rounded(activity, AppUi.CARD, AppUi.BORDER, 22));

        LinearLayout heading = AppUi.row(activity);
        LinearLayout headingCopy = AppUi.column(activity);
        AppUi.addWrap(headingCopy, AppUi.eyebrow(activity, "PLAN A FOCUSED SESSION"), 4, activity);
        AppUi.addWrap(headingCopy, AppUi.text(activity, "What are we learning?", 20, AppUi.TEXT, true), 0, activity);
        heading.addView(headingCopy, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView close = AppUi.text(activity, "×", 28, AppUi.MUTED, false);
        close.setGravity(Gravity.CENTER);
        close.setContentDescription("Close session planner");
        close.setOnClickListener(view -> dismiss());
        heading.addView(close, new LinearLayout.LayoutParams(AppUi.dp(activity, 38), AppUi.dp(activity, 42)));
        AppUi.addWrap(shell, heading, 12, activity);

        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(false);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setClipToPadding(false);
        LinearLayout body = AppUi.column(activity);
        body.setClipChildren(false);
        body.setClipToPadding(false);

        AppUi.addWrap(body, AppUi.eyebrow(activity, "CHOOSE A SESSION TYPE"), 8, activity);
        optionList = AppUi.column(activity);
        renderOptions();
        AppUi.addWrap(body, optionList, 14, activity);

        AppUi.addWrap(body, AppUi.eyebrow(activity, "TOPIC OR CHAPTER"), 6, activity);
        topicInput = new EditText(activity);
        topicInput.setSingleLine(true);
        topicInput.setTextSize(13);
        topicInput.setTextColor(AppUi.TEXT);
        topicInput.setHintTextColor(AppUi.MUTED);
        topicInput.setHint("What do you want to study?");
        topicInput.setInputType(android.text.InputType.TYPE_CLASS_TEXT
                | android.text.InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        topicInput.setPadding(AppUi.dp(activity, 13), AppUi.dp(activity, 10),
                AppUi.dp(activity, 13), AppUi.dp(activity, 10));
        topicInput.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 13));
        topicInput.setText(previous == null ? "Fractions and decimals" : previous.optString("topic", "Fractions and decimals"));
        AppUi.addWrap(body, topicInput, 12, activity);

        LinearLayout fields = AppUi.row(activity);
        LinearLayout difficultyField = AppUi.column(activity);
        LinearLayout durationField = AppUi.column(activity);
        AppUi.addWrap(difficultyField, AppUi.eyebrow(activity, "DIFFICULTY"), 5, activity);
        AppUi.addWrap(durationField, AppUi.eyebrow(activity, "DURATION"), 5, activity);
        difficultySpinner = spinner(new String[]{"Beginner", "Intermediate", "Advanced"});
        durationSpinner = spinner(new String[]{"5", "10", "15", "25", "45"});
        if (previous != null) {
            String oldDifficulty = previous.optString("difficulty", "Beginner");
            for (int index = 0; index < difficultySpinner.getCount(); index++) {
                if (oldDifficulty.equals(difficultySpinner.getItemAtPosition(index))) difficultySpinner.setSelection(index);
            }
            int oldDuration = previous.optInt("plannedMinutes", 15);
            for (int index = 0; index < durationSpinner.getCount(); index++) {
                if (String.valueOf(oldDuration).equals(durationSpinner.getItemAtPosition(index))) durationSpinner.setSelection(index);
            }
        } else {
            durationSpinner.setSelection(2);
        }
        AppUi.addWrap(difficultyField, difficultySpinner, 0, activity);
        AppUi.addWrap(durationField, durationSpinner, 0, activity);
        fields.addView(difficultyField, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        View gap = new View(activity);
        fields.addView(gap, new LinearLayout.LayoutParams(AppUi.dp(activity, 10), 1));
        fields.addView(durationField, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(body, fields, 14, activity);

        scroll.addView(body, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        shell.addView(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        summary = AppUi.text(activity, "", 11, AppUi.CYAN, true);
        AppUi.addWrap(shell, summary, 8, activity);
        Button start = AppUi.button(activity, "Start session  →", true);
        AppUi.addWrap(shell, start, 0, activity);
        start.setOnClickListener(view -> startPlan());
        difficultySpinner.setOnItemSelectedListener(new SimpleSelectionListener(this::updateSummary));
        durationSpinner.setOnItemSelectedListener(new SimpleSelectionListener(this::updateSummary));
        updateSummary();

        setContentView(shell);
        setCancelable(true);
    }

    private Spinner spinner(String[] values) {
        ArrayAdapter<String> adapter = new ArrayAdapter<String>(
                activity, android.R.layout.simple_spinner_item, values) {
            @Override
            public View getView(int position, View convertView, ViewGroup parent) {
                TextView text = new TextView(activity);
                text.setText(getItem(position));
                text.setTextColor(AppUi.TEXT);
                text.setTextSize(12);
                text.setGravity(Gravity.CENTER_VERTICAL);
                text.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 9),
                        AppUi.dp(activity, 8), AppUi.dp(activity, 9));
                return text;
            }

            @Override
            public View getDropDownView(int position, View convertView, ViewGroup parent) {
                TextView text = new TextView(activity);
                text.setText(getItem(position));
                text.setTextColor(AppUi.TEXT);
                text.setTextSize(13);
                text.setBackgroundColor(AppUi.CARD_LIGHT);
                text.setPadding(AppUi.dp(activity, 14), AppUi.dp(activity, 12),
                        AppUi.dp(activity, 14), AppUi.dp(activity, 12));
                return text;
            }
        };
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        Spinner spinner = new Spinner(activity);
        spinner.setAdapter(adapter);
        spinner.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        spinner.setPadding(AppUi.dp(activity, 2), AppUi.dp(activity, 2),
                AppUi.dp(activity, 2), AppUi.dp(activity, 2));
        return spinner;
    }

    private void renderOptions() {
        optionList.removeAllViews();
        for (int index = 0; index < OPTIONS.length; index++) {
            final int optionIndex = index;
            Option option = OPTIONS[index];
            boolean selected = index == selectedOption;
            LinearLayout card = AppUi.column(activity);
            card.setPadding(AppUi.dp(activity, 12), AppUi.dp(activity, 10),
                    AppUi.dp(activity, 12), AppUi.dp(activity, 10));
            card.setBackground(AppUi.rounded(activity,
                    selected ? 0xFF123A50 : AppUi.CARD_LIGHT,
                    selected ? AppUi.CYAN : AppUi.BORDER, 13));
            TextView title = AppUi.text(activity,
                    (selected ? "●  " : "○  ") + option.title, 13,
                    selected ? AppUi.CYAN : AppUi.TEXT, true);
            TextView description = AppUi.text(activity, option.description, 11, AppUi.MUTED, false);
            AppUi.addWrap(card, title, 3, activity);
            AppUi.addWrap(card, description, 0, activity);
            card.setClickable(true);
            card.setOnClickListener(view -> {
                selectedOption = optionIndex;
                renderOptions();
                updateSummary();
            });
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            params.bottomMargin = AppUi.dp(activity, 7);
            optionList.addView(card, params);
        }
    }

    private void updateSummary() {
        if (summary == null) return;
        Option option = OPTIONS[selectedOption];
        summary.setText(option.title + "  ·  " + durationSpinner.getSelectedItem()
                + " min  ·  " + difficultySpinner.getSelectedItem());
    }

    private void startPlan() {
        String topic = topicInput.getText().toString().trim();
        if (topic.isEmpty()) {
            topicInput.setError("Enter a topic or chapter");
            topicInput.requestFocus();
            return;
        }
        Option option = OPTIONS[selectedOption];
        Plan plan = new Plan(option, topic,
                String.valueOf(difficultySpinner.getSelectedItem()),
                Integer.parseInt(String.valueOf(durationSpinner.getSelectedItem())));
        dismiss();
        listener.onStart(plan);
    }

    @Override
    public void show() {
        super.show();
        Window window = getWindow();
        if (window != null) {
            int width = activity.getResources().getDisplayMetrics().widthPixels - AppUi.dp(activity, 28);
            int height = Math.round(activity.getResources().getDisplayMetrics().heightPixels * 0.84f);
            window.setBackgroundDrawableResource(android.R.color.transparent);
            window.setLayout(Math.min(width, AppUi.dp(activity, 520)), height);
            window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE
                    | WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN);
        }
    }

    private interface SelectionChanged { void changed(); }

    private static final class SimpleSelectionListener implements android.widget.AdapterView.OnItemSelectedListener {
        private final SelectionChanged callback;
        SimpleSelectionListener(SelectionChanged callback) { this.callback = callback; }
        @Override public void onItemSelected(android.widget.AdapterView<?> parent, View view, int position, long id) { callback.changed(); }
        @Override public void onNothingSelected(android.widget.AdapterView<?> parent) { callback.changed(); }
    }
}
