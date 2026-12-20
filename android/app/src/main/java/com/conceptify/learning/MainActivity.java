package com.conceptify.learning;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.graphics.Color;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String[] TABS = {"Home", "Analysis", "Courses", "Profile"};
    private static final String[] TAB_ICONS = {"⌂", "◔", "▤", "◉"};
    private static final Course[] COURSES = {
            new Course("ai", "Intro to AI", "Understand artificial intelligence, data and responsible use.", "AI FOUNDATIONS",
                    LearningEngine.ACTIVITY_LESSON,
                    new String[]{"What does AI stand for?", "Which information is used to train many AI models?", "Which is a responsible way to use AI?"},
                    new String[]{"artificial intelligence", "training data", "verify important answers"}),
            new Course("math", "Advanced Maths", "Build confidence with arithmetic, fractions and algebra.", "MATHEMATICS",
                    LearningEngine.ACTIVITY_QUIZ,
                    new String[]{"What is 12 × 8?", "What is 3/4 of 20?", "Solve: 5x = 45. What is x?"},
                    new String[]{"96", "15", "9"}),
            new Course("chinese", "Chinese Level HSK1", "Learn beginner Mandarin vocabulary, Pinyin and Hanzi.", "LANGUAGE",
                    LearningEngine.ACTIVITY_LANGUAGE,
                    new String[]{"Type the Hanzi for hello (nǐ hǎo).", "What does 谢谢 mean?", "Which Pinyin means water: shuǐ or huǒ?"},
                    new String[]{"你好", "thank you", "shuǐ"}),
            new Course("systems", "Native Systems Programming", "Explore Java, C++ and Rust fundamentals.", "JAVA · C++ · RUST",
                    LearningEngine.ACTIVITY_CODE,
                    new String[]{"Which language has an ownership and borrowing system?", "Which keyword declares a Java class?", "Which C++ feature releases resources through object lifetime?"},
                    new String[]{"rust", "class", "raii"})
    };

    private JSONObject state;
    private LinearLayout root;
    private LinearLayout screenContent;
    private LinearLayout bottomNavigation;
    private ScrollView contentScroll;
    private String activeTab = "Home";
    private boolean showingTutor = false;
    private long practiceStartedAt;
    private int practiceQuestionIndex;
    private Course activeCourse;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(AppUi.BG);
        getWindow().setNavigationBarColor(AppUi.BG);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE
                | WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN);
        state = LearningStore.load(this);
        buildShell();
        renderTab();
    }

    @Override
    protected void onPause() {
        LearningStore.save(this, state);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        LearningStore.save(this, state);
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (showingTutor) {
            showingTutor = false;
            renderTab();
            return;
        }
        super.onBackPressed();
    }

    private void buildShell() {
        root = AppUi.column(this);
        root.setBackgroundColor(AppUi.BG);
        root.setFitsSystemWindows(true);
        root.setClipChildren(false);
        root.setClipToPadding(false);
        setContentView(root);

        LinearLayout header = AppUi.row(this);
        header.setPadding(AppUi.dp(this, 18), AppUi.dp(this, 12), AppUi.dp(this, 18), AppUi.dp(this, 10));
        LinearLayout brand = AppUi.column(this);
        TextView title = AppUi.text(this, "CONCEPTIFY", 16, AppUi.TEXT, true);
        title.setLetterSpacing(0.08f);
        AppUi.addWrap(brand, title, 1, this);
        AppUi.addWrap(brand, AppUi.eyebrow(this, "YOUR LEARNING STUDIO"), 0, this);
        header.addView(brand, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView xp = AppUi.text(this, "⚡ " + state.optInt("xp", 0) + " XP", 12, AppUi.CYAN, true);
        xp.setPadding(AppUi.dp(this, 12), AppUi.dp(this, 8), AppUi.dp(this, 12), AppUi.dp(this, 8));
        xp.setBackground(AppUi.rounded(this, 0x2222D7F2, AppUi.BORDER, 25));
        header.addView(xp);
        root.addView(header, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        contentScroll = new ScrollView(this);
        contentScroll.setFillViewport(true);
        contentScroll.setClipToPadding(false);
        contentScroll.setVerticalScrollBarEnabled(false);
        screenContent = AppUi.column(this);
        screenContent.setPadding(AppUi.dp(this, 16), AppUi.dp(this, 8), AppUi.dp(this, 16), AppUi.dp(this, 32));
        screenContent.setClipChildren(false);
        screenContent.setClipToPadding(false);
        contentScroll.addView(screenContent, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        root.addView(contentScroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        bottomNavigation = AppUi.row(this);
        bottomNavigation.setPadding(AppUi.dp(this, 7), AppUi.dp(this, 7), AppUi.dp(this, 7), AppUi.dp(this, 8));
        bottomNavigation.setBackgroundColor(0xFF071422);
        root.addView(bottomNavigation, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        renderBottomNavigation();
    }

    private void renderBottomNavigation() {
        bottomNavigation.removeAllViews();
        for (int index = 0; index < TABS.length; index++) {
            final String tab = TABS[index];
            final boolean selected = tab.equals(activeTab);
            LinearLayout item = AppUi.column(this);
            item.setGravity(Gravity.CENTER);
            item.setPadding(AppUi.dp(this, 3), AppUi.dp(this, 7), AppUi.dp(this, 3), AppUi.dp(this, 6));
            item.setBackground(selected
                    ? AppUi.rounded(this, 0x2225D7ED, 0x5536DDF4, 13)
                    : AppUi.rounded(this, Color.TRANSPARENT, Color.TRANSPARENT, 13));
            TextView icon = AppUi.text(this, TAB_ICONS[index], 21, selected ? AppUi.CYAN : AppUi.MUTED, true);
            icon.setGravity(Gravity.CENTER);
            TextView label = AppUi.text(this, tab, 10, selected ? AppUi.CYAN : AppUi.MUTED, true);
            label.setGravity(Gravity.CENTER);
            AppUi.addWrap(item, icon, 0, this);
            AppUi.addWrap(item, label, 0, this);
            item.setOnClickListener(view -> {
                activeTab = tab;
                showingTutor = false;
                renderBottomNavigation();
                renderTab();
            });
            bottomNavigation.addView(item, new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        }
    }

    private void renderTab() {
        screenContent.removeAllViews();
        if (showingTutor) renderTutor();
        else if ("Home".equals(activeTab)) renderHome();
        else if ("Analysis".equals(activeTab)) renderAnalysis();
        else if ("Courses".equals(activeTab)) renderCourses();
        else renderProfile();
        contentScroll.post(() -> {
            if (showingTutor) contentScroll.fullScroll(View.FOCUS_DOWN);
            else contentScroll.scrollTo(0, 0);
        });
    }

    private void renderHome() {
        LinearLayout hero = AppUi.hero(this);
        AppUi.addWrap(hero, AppUi.eyebrow(this, "✦  YOUR PERSONAL STUDY COMPANION"), 9, this);
        AppUi.addWrap(hero, AppUi.text(this, "Hi, " + safeName() + "!", 27, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(hero, AppUi.text(this, "Your next concept starts here.", 14, AppUi.MUTED, false), 14, this);
        LinearLayout status = AppUi.row(this);
        status.addView(AppUi.text(this, "●  ACTIVE LEARNING SPACE", 10, AppUi.GREEN, true),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        status.addView(AppUi.text(this, NativeCore.isLoaded() ? "JAVA · RUST · C++" : "JAVA FALLBACK", 9, AppUi.CYAN, true));
        AppUi.addWrap(hero, status, 14, this);
        Button ask = AppUi.button(this, "Ask Conceptify Tutor", true);
        ask.setOnClickListener(view -> openTutor());
        AppUi.addWrap(hero, ask, 0, this);
        AppUi.addWrap(screenContent, hero, 14, this);

        LinearLayout stats = AppUi.row(this);
        addStat(stats, "⚡", String.valueOf(state.optInt("xp", 0)), "TOTAL XP", AppUi.CYAN);
        addStat(stats, "🔥", String.valueOf(state.optInt("streak", 0)), "DAY STREAK", AppUi.AMBER);
        addStat(stats, "♥", state.optInt("hearts", 5) + "/5", "HEARTS", AppUi.RED);
        AppUi.addWrap(screenContent, stats, 14, this);

        LinearLayout goal = AppUi.card(this);
        AppUi.addWrap(goal, AppUi.eyebrow(this, "TODAY'S LEARNING GOAL"), 5, this);
        int goalMinutes = Math.max(5, state.optInt("goalMinutes", 20));
        int minutes = state.optInt("dailySeconds", 0) / 60;
        AppUi.addWrap(goal, AppUi.text(this, minutes + " / " + goalMinutes + " minutes", 19, AppUi.TEXT, true), 8, this);
        ProgressBar progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgress(LearningEngine.progressPercent(minutes, goalMinutes));
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(AppUi.CYAN));
        progress.setProgressBackgroundTintList(android.content.res.ColorStateList.valueOf(0xFF20364B));
        AppUi.addWrap(goal, progress, 8, this);
        AppUi.addWrap(goal, AppUi.text(this, "Time is counted only during completed in-app practice sessions.", 11, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, goal, 14, this);

        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "CONTINUE LEARNING"), 8, this);
        addCourseCard(COURSES[1]);
        addCourseCard(COURSES[0]);
        LinearLayout quick = AppUi.card(this);
        AppUi.addWrap(quick, AppUi.text(this, "Your learning space", 16, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(quick, AppUi.text(this, "Explore courses, review your activity, or ask the built-in tutor for help.", 12, AppUi.MUTED, false), 10, this);
        Button explore = AppUi.button(this, "Explore all courses", false);
        explore.setOnClickListener(view -> {
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
        });
        AppUi.addWrap(quick, explore, 0, this);
        AppUi.addWrap(screenContent, quick, 4, this);
    }

    private void renderAnalysis() {
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "YOUR LEARNING ANALYSIS"), 5, this);
        AppUi.addWrap(screenContent, AppUi.text(this, "Progress that reflects completed work.", 21, AppUi.TEXT, true), 5, this);
        int accuracy = LearningEngine.accuracyPercent(
                state.optInt("quizCorrect", 0), state.optInt("quizIncorrect", 0));
        LinearLayout summary = AppUi.row(this);
        addStat(summary, "✓", accuracy + "%", "PRACTICE ACCURACY", AppUi.GREEN);
        addStat(summary, "▤", String.valueOf(state.optInt("activityCount", 0)), "COMPLETED SESSIONS", AppUi.CYAN);
        AppUi.addWrap(screenContent, summary, 14, this);

        LinearLayout accuracyCard = AppUi.card(this);
        AppUi.addWrap(accuracyCard, AppUi.text(this, "Practice accuracy", 15, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(accuracyCard, AppUi.text(this,
                state.optInt("quizCorrect", 0) + " correct · " + state.optInt("quizIncorrect", 0) + " incorrect",
                12, AppUi.MUTED, false), 9, this);
        ProgressBar accuracyBar = bar(accuracy);
        AppUi.addWrap(accuracyCard, accuracyBar, 3, this);
        AppUi.addWrap(screenContent, accuracyCard, 12, this);

        LinearLayout skills = AppUi.card(this);
        AppUi.addWrap(skills, AppUi.text(this, "Skill activity", 15, AppUi.TEXT, true), 4, this);
        int courses = completedCount();
        addProgressRow(skills, "Learning foundations", courses > 0 ? 100 : 0);
        addProgressRow(skills, "Mathematics practice", courseDone("math") ? 100 : 0);
        addProgressRow(skills, "Language practice", courseDone("chinese") ? 100 : 0);
        addProgressRow(skills, "Native coding", courseDone("systems") ? 100 : 0);
        AppUi.addWrap(screenContent, skills, 12, this);

        LinearLayout time = AppUi.card(this);
        AppUi.addWrap(time, AppUi.text(this, "Study time today", 15, AppUi.TEXT, true), 3, this);
        AppUi.addWrap(time, AppUi.text(this, LearningEngine.formatDuration(state.optInt("dailySeconds", 0)),
                22, AppUi.CYAN, true), 2, this);
        AppUi.addWrap(time, AppUi.text(this, "Goal: " + state.optInt("goalMinutes", 20) + " minutes · XP: " + state.optInt("xp", 0),
                12, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, time, 0, this);
    }

    private void renderCourses() {
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "COURSE LIBRARY"), 4, this);
        AppUi.addWrap(screenContent, AppUi.text(this, "Build skills one lesson at a time.", 21, AppUi.TEXT, true), 12, this);
        for (Course course : COURSES) addCourseCard(course);
        LinearLayout coding = AppUi.card(this);
        AppUi.addWrap(coding, AppUi.eyebrow(this, "NATIVE CODE TRACK"), 4, this);
        AppUi.addWrap(coding, AppUi.text(this, "Java · C++ · Rust", 17, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(coding, AppUi.text(this, "These are the app's implementation languages and the languages covered by the systems course. The editor does not claim to compile arbitrary code on-device.", 12, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, coding, 2, this);
    }

    private void renderProfile() {
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "LEARNER PROFILE"), 5, this);
        AppUi.addWrap(screenContent, AppUi.text(this, safeName(), 24, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(screenContent, AppUi.text(this, "Your preferences are stored locally on this device.", 12, AppUi.MUTED, false), 12, this);

        LinearLayout settings = AppUi.card(this);
        addSetting(settings, "Display name", safeName(), () -> editTextSetting("name", "Display name"));
        addSetting(settings, "Learning language", state.optString("language", "English"), () ->
                chooseSetting("language", "Choose language", new String[]{"English", "Hindi"}));
        addSetting(settings, "School board", state.optString("board", "CBSE"), () ->
                chooseSetting("board", "Choose board", new String[]{"CBSE", "ICSE", "ISC", "HBSE", "UP Board", "Maharashtra", "Rajasthan", "Other State Board"}));
        addSetting(settings, "Class", state.optString("schoolClass", "Class 7"), () ->
                chooseSetting("schoolClass", "Choose class", new String[]{"Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"}));
        addSetting(settings, "Daily goal", state.optInt("goalMinutes", 20) + " minutes", () ->
                chooseSetting("goalMinutes", "Daily goal", new String[]{"10", "15", "20", "25", "30", "45", "60"}));
        AppUi.addWrap(screenContent, settings, 12, this);

        LinearLayout about = AppUi.card(this);
        AppUi.addWrap(about, AppUi.text(this, "App architecture", 15, AppUi.TEXT, true), 6, this);
        AppUi.addWrap(about, AppUi.text(this, "Android UI: Java\nNative bridge: C++ / JNI\nLearning calculations: Rust\nProgress: local SharedPreferences\nAI tutor: offline rules only in this build", 12, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, about, 12, this);

        Button reset = AppUi.button(this, "Reset local learning data", false);
        reset.setOnClickListener(view -> new AlertDialog.Builder(this)
                .setTitle("Reset progress?")
                .setMessage("This clears XP, streaks, course completions and chat history stored on this device.")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Reset", (dialog, which) -> {
                    getSharedPreferences("conceptify_native_state", MODE_PRIVATE).edit().clear().apply();
                    state = LearningStore.load(this);
                    renderTab();
                    Toast.makeText(this, "Local progress reset", Toast.LENGTH_SHORT).show();
                }).show());
        AppUi.addWrap(screenContent, reset, 0, this);
    }

    private void renderTutor() {
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "CONCEPTIFY TUTOR"), 4, this);
        AppUi.addWrap(screenContent, AppUi.text(this, "Ask a learning question.", 21, AppUi.TEXT, true), 3, this);
        AppUi.addWrap(screenContent, AppUi.text(this,
                "Offline study helper · answers are rule-based, not generated by a connected AI model.",
                11, AppUi.MUTED, false), 12, this);

        JSONArray chat = state.optJSONArray("chat");
        if (chat != null) {
            for (int index = 0; index < chat.length(); index++) {
                JSONObject message = chat.optJSONObject(index);
                if (message != null) addChatBubble(message.optString("role", "assistant"), message.optString("text", ""));
            }
        }
        EditText input = new EditText(this);
        input.setSingleLine(false);
        input.setMinLines(2);
        input.setMaxLines(4);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE
                | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        input.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_SEND);
        input.setTextColor(AppUi.TEXT);
        input.setHintTextColor(AppUi.MUTED);
        input.setHint("Write your question...");
        input.setPadding(AppUi.dp(this, 13), AppUi.dp(this, 10), AppUi.dp(this, 13), AppUi.dp(this, 10));
        input.setBackground(AppUi.rounded(this, AppUi.CARD_LIGHT, AppUi.BORDER, 14));
        AppUi.addWrap(screenContent, input, 8, this);
        Button send = AppUi.button(this, "Send question", true);
        send.setOnClickListener(view -> {
            String question = input.getText().toString().trim();
            if (question.isEmpty()) {
                Toast.makeText(this, "Write a question first", Toast.LENGTH_SHORT).show();
                return;
            }
            appendChat("user", question);
            appendChat("assistant", LearningEngine.localTutorReply(question, state.optString("language", "English")));
            LearningStore.save(this, state);
            ((android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
                    .hideSoftInputFromWindow(input.getWindowToken(), 0);
            renderTab();
        });
        AppUi.addWrap(screenContent, send, 10, this);
        Button clear = AppUi.button(this, "Clear conversation", false);
        clear.setOnClickListener(view -> {
            try { state.put("chat", new JSONArray()); } catch (JSONException ignored) { }
            LearningStore.save(this, state);
            renderTab();
        });
        AppUi.addWrap(screenContent, clear, 0, this);
    }

    private void addChatBubble(String role, String text) {
        LinearLayout bubble = AppUi.card(this);
        boolean user = "user".equals(role);
        bubble.setBackground(AppUi.rounded(this, user ? 0xFF123C59 : AppUi.CARD, AppUi.BORDER, 15));
        AppUi.addWrap(bubble, AppUi.eyebrow(this, user ? "YOU" : "CONCEPTIFY"), 3, this);
        AppUi.addWrap(bubble, AppUi.text(this, text, 13, AppUi.TEXT, false), 0, this);
        AppUi.addWrap(screenContent, bubble, 8, this);
    }

    private void appendChat(String role, String text) {
        try {
            JSONArray chat = state.optJSONArray("chat");
            if (chat == null) chat = new JSONArray();
            JSONObject item = new JSONObject();
            item.put("role", role);
            item.put("text", text);
            chat.put(item);
            while (chat.length() > 60) chat.remove(0);
            state.put("chat", chat);
        } catch (JSONException ignored) { }
    }

    private void addCourseCard(Course course) {
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.eyebrow(this, course.category), 5, this);
        AppUi.addWrap(card, AppUi.text(this, course.title, 17, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(card, AppUi.text(this, course.description, 12, AppUi.MUTED, false), 9, this);
        boolean done = courseDone(course.id);
        TextView status = AppUi.text(this, done ? "✓ Course starter completed" : course.questions.length + " starter practice questions",
                11, done ? AppUi.GREEN : AppUi.MUTED, true);
        AppUi.addWrap(card, status, 8, this);
        Button start = AppUi.button(this, done ? "Practise again" : "Start learning", true);
        start.setOnClickListener(view -> startCourse(course));
        AppUi.addWrap(card, start, 0, this);
        AppUi.addWrap(screenContent, card, 12, this);
    }

    private void addStat(LinearLayout parent, String icon, String value, String label, int color) {
        LinearLayout card = AppUi.card(this);
        card.setPadding(AppUi.dp(this, 11), AppUi.dp(this, 12), AppUi.dp(this, 11), AppUi.dp(this, 11));
        TextView glyph = AppUi.text(this, icon, 17, color, true);
        AppUi.addWrap(card, glyph, 2, this);
        AppUi.addWrap(card, AppUi.text(this, value, 19, AppUi.TEXT, true), 1, this);
        AppUi.addWrap(card, AppUi.text(this, label, 9, AppUi.MUTED, true), 0, this);
        parent.addView(card, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        if (parent.getChildCount() < 3) {
            View gap = new View(this);
            parent.addView(gap, new LinearLayout.LayoutParams(AppUi.dp(this, 8), 1));
        }
    }

    private ProgressBar bar(int value) {
        ProgressBar progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgress(Math.max(0, Math.min(100, value)));
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(AppUi.CYAN));
        progress.setProgressBackgroundTintList(android.content.res.ColorStateList.valueOf(0xFF20364B));
        return progress;
    }

    private void addProgressRow(LinearLayout parent, String title, int value) {
        AppUi.addWrap(parent, AppUi.text(this, title + " · " + value + "%", 12, AppUi.TEXT, false), 4, this);
        AppUi.addWrap(parent, bar(value), 10, this);
    }

    private void addSetting(LinearLayout parent, String title, String value, Runnable action) {
        LinearLayout row = AppUi.row(this);
        LinearLayout text = AppUi.column(this);
        AppUi.addWrap(text, AppUi.text(this, title, 13, AppUi.TEXT, true), 1, this);
        AppUi.addWrap(text, AppUi.text(this, value, 11, AppUi.MUTED, false), 0, this);
        row.addView(text, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView chevron = AppUi.text(this, "›", 25, AppUi.CYAN, true);
        row.addView(chevron);
        row.setPadding(0, AppUi.dp(this, 8), 0, AppUi.dp(this, 8));
        row.setOnClickListener(view -> action.run());
        AppUi.addWrap(parent, row, 4, this);
    }

    private void chooseSetting(String key, String title, String[] choices) {
        new AlertDialog.Builder(this).setTitle(title).setItems(choices, (dialog, which) -> {
            try {
                if ("goalMinutes".equals(key)) state.put(key, Integer.parseInt(choices[which]));
                else state.put(key, choices[which]);
            } catch (JSONException ignored) { }
            LearningStore.save(this, state);
            renderTab();
        }).show();
    }

    private void editTextSetting(String key, String title) {
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        input.setText(state.optString(key, ""));
        new AlertDialog.Builder(this).setTitle(title).setView(input)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save", (dialog, which) -> {
                    String value = input.getText().toString().trim();
                    if (!value.isEmpty()) {
                        try { state.put(key, value); } catch (JSONException ignored) { }
                        LearningStore.save(this, state);
                        renderTab();
                    }
                }).show();
    }

    private void startCourse(Course course) {
        activeCourse = course;
        practiceQuestionIndex = 0;
        practiceStartedAt = System.currentTimeMillis();
        showPracticeQuestion();
    }

    private void showPracticeQuestion() {
        if (activeCourse == null) return;
        String prompt = activeCourse.questions[practiceQuestionIndex];
        LinearLayout panel = AppUi.column(this);
        panel.setPadding(AppUi.dp(this, 8), AppUi.dp(this, 4), AppUi.dp(this, 8), AppUi.dp(this, 12));
        panel.setClipChildren(false);
        TextView counter = AppUi.eyebrow(this, "QUESTION " + (practiceQuestionIndex + 1) + " OF " + activeCourse.questions.length);
        AppUi.addWrap(panel, counter, 8, this);
        AppUi.addWrap(panel, AppUi.text(this, prompt, 16, AppUi.TEXT, true), 10, this);
        EditText answer = new EditText(this);
        answer.setSingleLine(true);
        answer.setTextColor(AppUi.TEXT);
        answer.setHintTextColor(AppUi.MUTED);
        answer.setHint("Your answer");
        answer.setPadding(AppUi.dp(this, 12), AppUi.dp(this, 10), AppUi.dp(this, 12), AppUi.dp(this, 10));
        answer.setBackground(AppUi.rounded(this, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        AppUi.addWrap(panel, answer, 0, this);
        ScrollView practiceScroll = new ScrollView(this);
        practiceScroll.setFillViewport(false);
        practiceScroll.setVerticalScrollBarEnabled(false);
        practiceScroll.setClipToPadding(false);
        practiceScroll.addView(panel, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        AlertDialog dialog = new AlertDialog.Builder(this)
                .setTitle(activeCourse.title)
                .setView(practiceScroll)
                .setNegativeButton("Exit", (d, which) -> activeCourse = null)
                .setPositiveButton("Check answer", null)
                .create();
        dialog.setOnShowListener(ignored -> dialog.getButton(DialogInterface.BUTTON_POSITIVE).setOnClickListener(view -> {
            String actual = answer.getText().toString().trim();
            String expected = activeCourse.answers[practiceQuestionIndex];
            boolean correct = normalizeAnswer(actual).equals(normalizeAnswer(expected));
            LearningStore.recordAnswer(state, correct);
            LearningStore.save(this, state);
            if (!correct) {
                Toast.makeText(this, "Not quite. Review the question and try again.", Toast.LENGTH_SHORT).show();
                return;
            }
            practiceQuestionIndex++;
            if (practiceQuestionIndex < activeCourse.questions.length) {
                dialog.dismiss();
                showPracticeQuestion();
            } else {
                Course finished = activeCourse;
                activeCourse = null;
                boolean firstCompletion = LearningStore.completeCourse(state, finished.id);
                int xp = firstCompletion ? LearningEngine.xpForActivity(finished.activityType) : 0;
                long elapsed = Math.max(1L, (System.currentTimeMillis() - practiceStartedAt) / 1000L);
                LearningStore.recordStudy(this, state, elapsed, xp);
                Toast.makeText(this, firstCompletion ? "Course starter completed · +" + xp + " XP" : "Practice completed · progress saved",
                        Toast.LENGTH_LONG).show();
                dialog.dismiss();
                showingTutor = false;
                renderTab();
            }
        }));
        dialog.show();
        dialog.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN
                | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
    }

    private String normalizeAnswer(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", " ");
    }

    private boolean courseDone(String id) {
        JSONArray completed = state.optJSONArray("completedCourses");
        if (completed == null) return false;
        for (int index = 0; index < completed.length(); index++) {
            if (id.equals(completed.optString(index))) return true;
        }
        return false;
    }

    private int completedCount() {
        JSONArray completed = state.optJSONArray("completedCourses");
        return completed == null ? 0 : completed.length();
    }

    private String safeName() {
        String name = state.optString("name", "Learner").trim();
        return name.isEmpty() ? "Learner" : name;
    }

    private void openTutor() {
        showingTutor = true;
        renderTab();
    }

    private static final class Course {
        final String id;
        final String title;
        final String description;
        final String category;
        final int activityType;
        final String[] questions;
        final String[] answers;

        Course(String id, String title, String description, String category, int activityType,
               String[] questions, String[] answers) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.category = category;
            this.activityType = activityType;
            this.questions = questions;
            this.answers = answers;
        }
    }
}
