package com.conceptify.learning;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.graphics.Rect;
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
    private static final int REQUEST_ACADEMIC_PDF = 7249;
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
    private boolean showingSchoolStudy = false;
    private boolean showingLanguageStudio = false;
    private boolean showingCodingStudio = false;
    private boolean showingAcademicLibrary = false;
    private long practiceStartedAt;
    private int practiceQuestionIndex;
    private Course activeCourse;
    private TextView xpHeader;
    private boolean keyboardVisible;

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
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_ACADEMIC_PDF) return;
        if (resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri uri = data.getData();
            try {
                getContentResolver().takePersistableUriPermission(uri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (SecurityException ignored) { }
            JSONObject metadata = state.optJSONObject("pendingAcademicPdf");
            new Thread(() -> {
                JSONObject registered = AcademicContentStore.registerPdf(
                        MainActivity.this, state, metadata, uri);
                AcademicPdfIngestor.Result ingestion = null;
                if (registered != null && registered.optBoolean("permissionConfirmedByUser", false)) {
                    ingestion = AcademicPdfIngestor.ingest(
                            MainActivity.this, state, registered, uri);
                }
                final JSONObject savedDocument = registered;
                final AcademicPdfIngestor.Result extractionResult = ingestion;
                runOnUiThread(() -> {
                    if (savedDocument == null) {
                        Toast.makeText(this, "That document could not be registered as a PDF.",
                                Toast.LENGTH_LONG).show();
                    } else if (extractionResult == null) {
                        Toast.makeText(this,
                                "PDF reference saved only. Text was not extracted because indexing rights were not confirmed.",
                                Toast.LENGTH_LONG).show();
                    } else {
                        Toast.makeText(this, extractionResult.message,
                                Toast.LENGTH_LONG).show();
                    }
                    state.remove("pendingAcademicPdf");
                    LearningStore.save(this, state);
                    if (showingAcademicLibrary) renderTab();
                });
            }, "Conceptify-PDF-Registry-And-Extraction").start();
            return;
        }
        state.remove("pendingAcademicPdf");
        LearningStore.save(this, state);
        if (showingAcademicLibrary) renderTab();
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
        if (showingAcademicLibrary) {
            showingAcademicLibrary = false;
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
            return;
        }
        if (showingCodingStudio) {
            showingCodingStudio = false;
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
            return;
        }
        if (showingLanguageStudio) {
            showingLanguageStudio = false;
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
            return;
        }
        if (showingSchoolStudy) {
            showingSchoolStudy = false;
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
            return;
        }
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
        root.setFocusableInTouchMode(true);
        setContentView(root);
        root.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
            Rect visibleFrame = new Rect();
            root.getWindowVisibleDisplayFrame(visibleFrame);
            int screenHeight = root.getRootView().getHeight();
            int obscuredHeight = Math.max(0, screenHeight - visibleFrame.bottom);
            boolean visible = obscuredHeight > screenHeight / 5;
            if (visible && !keyboardVisible && showingTutor && contentScroll != null) {
                contentScroll.post(() -> contentScroll.fullScroll(View.FOCUS_DOWN));
            }
            keyboardVisible = visible;
        });

        LinearLayout header = AppUi.row(this);
        header.setPadding(AppUi.dp(this, 18), AppUi.dp(this, 12), AppUi.dp(this, 18), AppUi.dp(this, 10));
        LinearLayout brand = AppUi.column(this);
        TextView title = AppUi.text(this, "CONCEPTIFY", 16, AppUi.TEXT, true);
        title.setLetterSpacing(0.08f);
        AppUi.addWrap(brand, title, 1, this);
        AppUi.addWrap(brand, AppUi.eyebrow(this, "YOUR LEARNING STUDIO"), 0, this);
        header.addView(brand, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView xp = AppUi.text(this, "⚡ " + state.optInt("xp", 0) + " XP", 12, AppUi.CYAN, true);
        xpHeader = xp;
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
            item.setMinimumHeight(AppUi.dp(this, 58));
            AppUi.addWrap(item, icon, 0, this);
            AppUi.addWrap(item, label, 0, this);
            item.setOnClickListener(view -> {
                activeTab = tab;
                showingTutor = false;
                showingSchoolStudy = false;
                showingLanguageStudio = false;
                showingCodingStudio = false;
                showingAcademicLibrary = false;
                renderBottomNavigation();
                renderTab();
            });
            bottomNavigation.addView(item, new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        }
    }

    private void renderTab() {
        screenContent.removeAllViews();
        if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
        if (showingTutor) renderTutor();
        else if (showingSchoolStudy) renderSchoolStudy();
        else if (showingLanguageStudio) renderLanguageStudio();
        else if (showingCodingStudio) renderCodingStudio();
        else if (showingAcademicLibrary) renderAcademicLibrary();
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
        Button begin = AppUi.button(this, "Begin Session  →", true);
        begin.setOnClickListener(view -> showSessionPlanner());
        AppUi.addWrap(hero, begin, 0, this);
        AppUi.addWrap(screenContent, hero, 14, this);

        LinearLayout stats = AppUi.row(this);
        addStat(stats, "⚡", String.valueOf(state.optInt("xp", 0)), "TOTAL XP", AppUi.CYAN);
        addStat(stats, "🔥", String.valueOf(state.optInt("streak", 0)), "DAY STREAK", AppUi.AMBER);
        addStat(stats, "♥", state.optInt("hearts", 5) + "/5", "HEARTS", AppUi.RED);
        AppUi.addWrap(screenContent, stats, 14, this);

        addLastSessionCard();

        LinearLayout goal = AppUi.card(this);
        AppUi.addWrap(goal, AppUi.eyebrow(this, "TODAY'S LEARNING GOAL"), 5, this);
        int goalMinutes = Math.max(5, state.optInt("goalMinutes", 20));
        int minutes = state.optString("dailyDate", "").equals(LearningEngine.todayKey())
                ? state.optInt("dailySeconds", 0) / 60 : 0;
        AppUi.addWrap(goal, AppUi.text(this, minutes + " / " + goalMinutes + " minutes", 19, AppUi.TEXT, true), 8, this);
        ProgressBar progress = bar(LearningEngine.progressPercent(minutes, goalMinutes));
        AppUi.addWrap(goal, progress, 8, this);
        LinearLayout goalFooter = AppUi.row(this);
        goalFooter.addView(AppUi.text(this,
                minutes >= goalMinutes ? "Daily goal reached" : Math.max(0, goalMinutes - minutes) + " minutes remaining",
                11, AppUi.MUTED, false),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView start = AppUi.text(this, "Plan a session  →", 11, AppUi.CYAN, true);
        start.setPadding(AppUi.dp(this, 8), AppUi.dp(this, 7), AppUi.dp(this, 2), AppUi.dp(this, 7));
        start.setOnClickListener(view -> showSessionPlanner());
        goalFooter.addView(start);
        AppUi.addWrap(goal, goalFooter, 0, this);
        AppUi.addWrap(screenContent, goal, 14, this);

        renderHomeTutorPreview();
        addRecentActivitySection();

        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "CONTINUE LEARNING"), 8, this);
        addCourseCard(COURSES[1]);
        addCourseCard(COURSES[0]);

        LinearLayout challenge = AppUi.card(this);
        AppUi.addWrap(challenge, AppUi.eyebrow(this, "DAILY CHALLENGE"), 5, this);
        AppUi.addWrap(challenge, AppUi.text(this,
                minutes > 0 ? "Build on today's momentum." : "One focused lesson is enough to begin.",
                16, AppUi.TEXT, true), 5, this);
        AppUi.addWrap(challenge, AppUi.text(this,
                "Complete a language, coding or school revision activity. Only completed practice is added to your progress.",
                12, AppUi.MUTED, false), 9, this);
        Button explore = AppUi.button(this, "Explore learning paths", false);
        explore.setOnClickListener(view -> {
            activeTab = "Courses";
            renderBottomNavigation();
            renderTab();
        });
        AppUi.addWrap(challenge, explore, 0, this);
        AppUi.addWrap(screenContent, challenge, 4, this);
    }

    private void addLastSessionCard() {
        JSONObject plan = state.optJSONObject("lastSessionPlan");
        if (plan == null) return;
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.eyebrow(this, "LAST PLANNED SESSION"), 5, this);
        AppUi.addWrap(card, AppUi.text(this, plan.optString("title", "Learning session"), 16, AppUi.TEXT, true), 4, this);
        String description = plan.optString("topic", "Study topic") + "  ·  "
                + plan.optString("difficulty", "Beginner") + "  ·  planned "
                + plan.optInt("plannedMinutes", 15) + " min";
        AppUi.addWrap(card, AppUi.text(this, description, 11, AppUi.MUTED, false), 9, this);
        Button resume = AppUi.button(this, "Resume planned session", true);
        resume.setOnClickListener(view -> launchPlan(plan));
        AppUi.addWrap(card, resume, 0, this);
        AppUi.addWrap(screenContent, card, 14, this);
    }

    private void renderHomeTutorPreview() {
        LinearLayout card = AppUi.card(this);
        LinearLayout heading = AppUi.row(this);
        LinearLayout headingCopy = AppUi.column(this);
        AppUi.addWrap(headingCopy, AppUi.eyebrow(this, "ASK · EXPLORE · UNDERSTAND"), 3, this);
        AppUi.addWrap(headingCopy, AppUi.text(this, "Talk to Conceptify", 17, AppUi.TEXT, true), 0, this);
        heading.addView(headingCopy, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView local = AppUi.text(this, "● LOCAL TUTOR", 9, AppUi.GREEN, true);
        local.setPadding(AppUi.dp(this, 8), AppUi.dp(this, 6), AppUi.dp(this, 8), AppUi.dp(this, 6));
        local.setBackground(AppUi.rounded(this, 0x2210B981, 0x5532B78A, 20));
        heading.addView(local);
        AppUi.addWrap(card, heading, 8, this);

        JSONArray chat = state.optJSONArray("chat");
        String latest = "";
        if (chat != null) {
            for (int index = chat.length() - 1; index >= 0; index--) {
                JSONObject item = chat.optJSONObject(index);
                if (item != null && "assistant".equals(item.optString("role"))) {
                    latest = item.optString("text", "");
                    break;
                }
            }
        }
        if (latest.isEmpty()) {
            latest = "Namaste! I can help you break a topic into small, clear steps. What are you learning today?";
        }
        LinearLayout bubble = AppUi.row(this);
        bubble.setPadding(AppUi.dp(this, 11), AppUi.dp(this, 10), AppUi.dp(this, 11), AppUi.dp(this, 10));
        bubble.setBackground(AppUi.rounded(this, AppUi.CARD_LIGHT, AppUi.BORDER, 13));
        TextView sparkle = AppUi.text(this, "✦", 16, AppUi.CYAN, true);
        sparkle.setGravity(Gravity.CENTER);
        bubble.addView(sparkle, new LinearLayout.LayoutParams(
                AppUi.dp(this, 24), ViewGroup.LayoutParams.WRAP_CONTENT));
        TextView message = AppUi.text(this, latest, 12, AppUi.TEXT, false);
        LinearLayout.LayoutParams messageParams = new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        messageParams.leftMargin = AppUi.dp(this, 8);
        bubble.addView(message, messageParams);
        AppUi.addWrap(card, bubble, 9, this);

        LinearLayout inputRow = AppUi.row(this);
        EditText prompt = new EditText(this);
        prompt.setSingleLine(true);
        prompt.setTextSize(12);
        prompt.setTextColor(AppUi.TEXT);
        prompt.setHintTextColor(AppUi.MUTED);
        prompt.setHint("Ask anything...");
        prompt.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_SEND);
        prompt.setOnFocusChangeListener((view, hasFocus) -> {
            if (hasFocus) contentScroll.post(() -> contentScroll.fullScroll(View.FOCUS_DOWN));
        });
        prompt.setPadding(AppUi.dp(this, 12), AppUi.dp(this, 8), AppUi.dp(this, 12), AppUi.dp(this, 8));
        prompt.setBackground(AppUi.rounded(this, AppUi.BG, AppUi.BORDER, 12));
        inputRow.addView(prompt, new LinearLayout.LayoutParams(0,
                AppUi.dp(this, 46), 1));
        Button send = AppUi.button(this, "Send", true);
        LinearLayout.LayoutParams sendParams = new LinearLayout.LayoutParams(
                AppUi.dp(this, 76), AppUi.dp(this, 46));
        sendParams.leftMargin = AppUi.dp(this, 8);
        inputRow.addView(send, sendParams);
        send.setOnClickListener(view -> {
            String question = prompt.getText().toString().trim();
            if (question.isEmpty()) {
                prompt.setError("Enter a question");
                return;
            }
            sendTutorQuestion(question);
            ((android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
                    .hideSoftInputFromWindow(prompt.getWindowToken(), 0);
            renderTab();
        });
        prompt.setOnEditorActionListener((view, actionId, event) -> {
            if (actionId == android.view.inputmethod.EditorInfo.IME_ACTION_SEND) {
                send.performClick();
                return true;
            }
            return false;
        });
        AppUi.addWrap(card, inputRow, 8, this);
        Button openTutor = AppUi.button(this, "Open tutor conversation", false);
        openTutor.setOnClickListener(view -> openTutor());
        AppUi.addWrap(card, openTutor, 0, this);
        AppUi.addWrap(screenContent, card, 14, this);
    }

    private void addRecentActivitySection() {
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "PICK UP WHERE YOU LEFT OFF"), 4, this);
        AppUi.addWrap(screenContent, AppUi.text(this, "Continue learning", 18, AppUi.TEXT, true), 7, this);
        JSONArray history = state.optJSONArray("activityLog");
        if (history == null || history.length() == 0) {
            LinearLayout empty = AppUi.card(this);
            AppUi.addWrap(empty, AppUi.text(this,
                    "Complete a lesson or practice set and your recent activity will appear here.",
                    12, AppUi.MUTED, false), 0, this);
            AppUi.addWrap(screenContent, empty, 14, this);
            return;
        }
        LinearLayout list = AppUi.card(this);
        int shown = 0;
        for (int index = history.length() - 1; index >= 0 && shown < 3; index--, shown++) {
            JSONObject item = history.optJSONObject(index);
            if (item == null) continue;
            LinearLayout row = AppUi.row(this);
            TextView glyph = AppUi.text(this, "◌", 20, AppUi.CYAN, true);
            glyph.setGravity(Gravity.CENTER);
            row.addView(glyph, new LinearLayout.LayoutParams(AppUi.dp(this, 32),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            LinearLayout copy = AppUi.column(this);
            String title = item.optString("title", "Learning session");
            String subject = item.optString("subject", "Practice");
            long seconds = Math.max(0L, item.optLong("seconds", 0L));
            String duration = seconds < 60L ? seconds + " sec" : (seconds / 60L) + " min";
            String meta = subject + "  ·  " + duration + "  ·  +" + item.optInt("xp", 0) + " XP";
            AppUi.addWrap(copy, AppUi.text(this, title, 13, AppUi.TEXT, true), 2, this);
            AppUi.addWrap(copy, AppUi.text(this, meta, 10, AppUi.MUTED, false), 0, this);
            row.addView(copy, new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1));
            AppUi.addWrap(list, row, 7, this);
            if (index > 0 && shown < 2) {
                View divider = new View(this);
                divider.setBackgroundColor(AppUi.BORDER);
                list.addView(divider, new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, AppUi.dp(this, 1)));
            }
        }
        AppUi.addWrap(screenContent, list, 14, this);
    }

    private void sendTutorQuestion(String question) {
        String clean = question == null ? "" : question.trim();
        if (clean.isEmpty()) return;
        appendChat("user", clean);
        appendChat("assistant", LearningEngine.localTutorReply(clean, state.optString("language", "English")));
        LearningStore.save(this, state);
    }

    private void showSessionPlanner() {
        JSONObject previous = state.optJSONObject("lastSessionPlan");
        SessionPlannerDialog dialog = new SessionPlannerDialog(this, previous, this::startPlannedSession);
        dialog.show();
    }

    private void startPlannedSession(SessionPlannerDialog.Plan plan) {
        JSONObject stored = plan.toJson();
        try { state.put("lastSessionPlan", stored); } catch (JSONException ignored) { }
        LearningStore.save(this, state);
        launchPlan(stored);
    }

    private void launchPlan(JSONObject plan) {
        String mode = plan.optString("mode", "tutor");
        String topic = plan.optString("topic", "today's topic");
        String difficulty = plan.optString("difficulty", "beginner");
        if ("school".equals(mode)) {
            activeTab = "Courses";
            showingTutor = false;
            showingSchoolStudy = true;
            renderBottomNavigation();
            renderTab();
            return;
        }
        int duration = plan.optInt("plannedMinutes", 15);
        if ("tutor".equals(mode)) {
            activeTab = "Home";
            showingTutor = true;
            renderBottomNavigation();
            sendTutorQuestion("Help me study " + topic + " at " + difficulty.toLowerCase(Locale.ROOT)
                    + " level. Plan a " + duration + "-minute session.");
            renderTab();
            return;
        }
        activeTab = "Courses";
        showingTutor = false;
        renderBottomNavigation();
        renderTab();
        String courseId = plan.optString("courseId", "math");
        for (Course course : COURSES) {
            if (course.id.equals(courseId)) {
                startCourse(course);
                return;
            }
        }
        startCourse(COURSES[1]);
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
        AppUi.addWrap(screenContent, AppUi.text(this, "Build skills one lesson at a time.", 21, AppUi.TEXT, true), 5, this);
        AppUi.addWrap(screenContent, AppUi.text(this,
                "Explore short lessons across school subjects, 39 natural and constructed languages, programming languages and career roadmaps.",
                12, AppUi.MUTED, false), 12, this);
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "FEATURED COURSES"), 7, this);
        for (Course course : COURSES) addCourseCard(course);
        AppUi.addWrap(screenContent, AppUi.eyebrow(this, "LEARNING STUDIOS"), 8, this);
        addLanguageStudioCard();
        addCodingStudioCard();
        addStudioCard("Native Systems Practice", "Starter concepts for Java, C++ and Rust.", "Open coding practice", COURSES[3]);
        addStudioCard("Indian School Revision", "Choose your board, class, subject and chapter. Open notes, formulas, MCQs and practice.", "Open School Hub", null);
        addAcademicLibraryCard();
        LinearLayout note = AppUi.card(this);
        AppUi.addWrap(note, AppUi.text(this, "Content coverage", 14, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(note, AppUi.text(this,
                "These are starter exercises, not a complete verified CBSE, ICSE or state-board syllabus. Use your school's textbook and syllabus for full exam preparation.",
                11, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, note, 4, this);
    }

    private void addLanguageStudioCard() {
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.eyebrow(this, "39 LANGUAGES · A1 TO B2 PATH MAP"), 4, this);
        AppUi.addWrap(card, AppUi.text(this, "Language Studio", 16, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(card, AppUi.text(this,
                "Arabic, Mandarin, Japanese, Hindi, Korean and 34 more courses. Includes writing-system samples, a vocabulary notebook and adaptive spaced repetition.",
                11, AppUi.MUTED, false), 9, this);
        Button open = AppUi.button(this, "Open all language courses", true);
        open.setOnClickListener(view -> openLanguageStudio());
        AppUi.addWrap(card, open, 0, this);
        AppUi.addWrap(screenContent, card, 10, this);
    }

    private void addCodingStudioCard() {
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.eyebrow(this, "25 TRACKS · 150 INTERACTIVE LESSONS"), 4, this);
        AppUi.addWrap(card, AppUi.text(this, "Coding Studio", 16, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(card, AppUi.text(this,
                "Python, JavaScript, TypeScript, HTML/CSS, PHP, C/C++, Java, Go, Rust, Swift, Dart, SQL, R and more. Six short lessons per track, code-editor exercises, debugging checkpoints, placement quiz and career roadmaps.",
                11, AppUi.MUTED, false), 9, this);
        Button open = AppUi.button(this, "Open Coding Studio", true);
        open.setOnClickListener(view -> openCodingStudio());
        AppUi.addWrap(card, open, 0, this);
        AppUi.addWrap(screenContent, card, 10, this);
    }

    private void addAcademicLibraryCard() {
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.eyebrow(this, "ALL BOARDS · CLASSES 1–12 · RAG-READY"), 4, this);
        AppUi.addWrap(card, AppUi.text(this, "Complete Study Library", 16, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(card, AppUi.text(this,
                "Official NCERT, CBSE, CISCE, HBSE, UPMSP, Maharashtra and Rajasthan source links; year/version tags; medium and subject filters; teacher-reviewed lessons; grounded RAG retrieval; Maths micro-steps and proofreading.",
                11, AppUi.MUTED, false), 9, this);
        Button open = AppUi.button(this, "Open Complete Study Library", true);
        open.setOnClickListener(view -> openAcademicLibrary());
        AppUi.addWrap(card, open, 0, this);
        AppUi.addWrap(screenContent, card, 10, this);
    }

    private void addStudioCard(String title, String description, String action, Course course) {
        LinearLayout card = AppUi.card(this);
        AppUi.addWrap(card, AppUi.text(this, title, 16, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(card, AppUi.text(this, description, 12, AppUi.MUTED, false), 9, this);
        Button open = AppUi.button(this, action, false);
        open.setOnClickListener(view -> {
            if (course == null) openSchoolStudy();
            else startCourse(course);
        });
        AppUi.addWrap(card, open, 0, this);
        AppUi.addWrap(screenContent, card, 10, this);
    }

    private void renderProfile() {
        LinearLayout identity = AppUi.hero(this);
        AppUi.addWrap(identity, AppUi.eyebrow(this, "LEARNER PROFILE"), 5, this);
        AppUi.addWrap(identity, AppUi.text(this, safeName(), 24, AppUi.TEXT, true), 4, this);
        AppUi.addWrap(identity, AppUi.text(this,
                "Your preferences and learning progress are saved locally on this device.",
                12, AppUi.MUTED, false), 0, this);
        AppUi.addWrap(screenContent, identity, 14, this);

        LinearLayout metrics = AppUi.row(this);
        addStat(metrics, "⚡", String.valueOf(state.optInt("xp", 0)), "TOTAL XP", AppUi.CYAN);
        addStat(metrics, "🔥", String.valueOf(state.optInt("streak", 0)), "DAY STREAK", AppUi.AMBER);
        addStat(metrics, "▤", String.valueOf(state.optInt("activityCount", 0)), "ACTIVITIES", AppUi.GREEN);
        AppUi.addWrap(screenContent, metrics, 14, this);

        LinearLayout settings = AppUi.card(this);
        AppUi.addWrap(settings, AppUi.eyebrow(this, "PERSONAL DETAILS"), 5, this);
        addSetting(settings, "Display name", safeName(), () -> editTextSetting("name", "Display name"));
        AppUi.addWrap(screenContent, settings, 12, this);

        LinearLayout learning = AppUi.card(this);
        AppUi.addWrap(learning, AppUi.eyebrow(this, "LEARNING PREFERENCES"), 5, this);
        addSetting(learning, "Learning language", state.optString("language", "English"), () ->
                chooseSetting("language", "Choose language", new String[]{"English", "Hindi"}));
        addSetting(learning, "School board", state.optString("board", "CBSE"), () ->
                chooseSetting("board", "Choose board", new String[]{"CBSE", "ICSE", "ISC", "HBSE", "UP Board", "Maharashtra", "Rajasthan", "Other State Board"}));
        addSetting(learning, "Class", state.optString("schoolClass", "Class 7"), () ->
                chooseSetting("schoolClass", "Choose class", new String[]{"Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"}));
        addSetting(learning, "Active language course",
                LanguageCatalog.byCode(state.optString("activeLanguageCode", "zh")).name,
                () -> openLanguageStudio());
        addSetting(learning, "Active coding track",
                CodingCatalog.byId(state.optString("activeCodingTrack", "python")).name,
                () -> openCodingStudio());
        addSetting(learning, "Coding placement level", state.optString("codingLevel", "Not assessed"),
                () -> openCodingStudio());
        addSetting(learning, "Daily goal", state.optInt("goalMinutes", 20) + " minutes", () ->
                chooseSetting("goalMinutes", "Daily goal", new String[]{"10", "15", "20", "25", "30", "45", "60"}));
        AppUi.addWrap(screenContent, learning, 12, this);

        LinearLayout about = AppUi.card(this);
        AppUi.addWrap(about, AppUi.eyebrow(this, "APP ARCHITECTURE"), 5, this);
        AppUi.addWrap(about, AppUi.text(this,
                "Android UI: Java\nNative bridge: C++ / JNI\nLearning calculations: Rust\nProgress: local SharedPreferences\nAI tutor: offline rules only in this build",
                12, AppUi.MUTED, false), 0, this);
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
        input.setOnFocusChangeListener((view, hasFocus) -> {
            if (hasFocus) contentScroll.post(() -> contentScroll.fullScroll(View.FOCUS_DOWN));
        });
        input.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_SEND);
        Button send = AppUi.button(this, "Send question", true);
        send.setOnClickListener(view -> {
            String question = input.getText().toString().trim();
            if (question.isEmpty()) {
                Toast.makeText(this, "Write a question first", Toast.LENGTH_SHORT).show();
                return;
            }
            sendTutorQuestion(question);
            ((android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
                    .hideSoftInputFromWindow(input.getWindowToken(), 0);
            renderTab();
        });
        AppUi.addWrap(screenContent, send, 10, this);
        input.setOnEditorActionListener((view, actionId, event) -> {
            if (actionId == android.view.inputmethod.EditorInfo.IME_ACTION_SEND) {
                send.performClick();
                return true;
            }
            return false;
        });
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
        if (parent.getChildCount() > 0) {
            View gap = new View(this);
            parent.addView(gap, new LinearLayout.LayoutParams(AppUi.dp(this, 8), 1));
        }
        parent.addView(card, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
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
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setMinimumHeight(AppUi.dp(this, 60));
        row.setPadding(AppUi.dp(this, 3), AppUi.dp(this, 8),
                AppUi.dp(this, 3), AppUi.dp(this, 8));
        LinearLayout text = AppUi.column(this);
        AppUi.addWrap(text, AppUi.text(this, title, 13, AppUi.TEXT, true), 2, this);
        TextView current = AppUi.text(this, value, 11, AppUi.MUTED, false);
        current.setMaxLines(2);
        AppUi.addWrap(text, current, 0, this);
        row.addView(text, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView chevron = AppUi.text(this, "›", 25, AppUi.CYAN, true);
        chevron.setGravity(Gravity.CENTER);
        row.addView(chevron, new LinearLayout.LayoutParams(
                AppUi.dp(this, 28), ViewGroup.LayoutParams.MATCH_PARENT));
        row.setBackgroundResource(android.R.drawable.list_selector_background);
        row.setOnClickListener(view -> action.run());
        AppUi.addWrap(parent, row, 0, this);
        View divider = new View(this);
        divider.setBackgroundColor(AppUi.BORDER);
        parent.addView(divider, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, AppUi.dp(this, 1)));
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
        showingSchoolStudy = false;
        showingLanguageStudio = false;
        showingCodingStudio = false;
        showingTutor = false;
        activeCourse = course;
        practiceQuestionIndex = 0;
        practiceStartedAt = System.currentTimeMillis();
        showPracticeQuestion();
    }

    private void showPracticeQuestion() {
        if (activeCourse == null) return;
        final Course course = activeCourse;
        int questionIndex = practiceQuestionIndex;
        String[] options = optionsForQuestion(course, questionIndex);
        int correctIndex = -1;
        String expected = normalizeAnswer(course.answers[questionIndex]);
        for (int index = 0; index < options.length; index++) {
            if (normalizeAnswer(options[index]).equals(expected)) {
                correctIndex = index;
                break;
            }
        }
        if (correctIndex < 0) {
            activeCourse = null;
            Toast.makeText(this, "This practice question is not configured correctly.", Toast.LENGTH_LONG).show();
            renderTab();
            return;
        }
        String step = "QUESTION " + (questionIndex + 1) + " OF " + course.questions.length;
        PracticeQuestionDialog dialog = new PracticeQuestionDialog(
                this, course.title, step, course.questions[questionIndex], options, correctIndex,
                new PracticeQuestionDialog.Listener() {
                    @Override public void onCorrect() {
                        LearningStore.recordAnswer(state, true);
                        LearningStore.save(MainActivity.this, state);
                        practiceQuestionIndex++;
                        if (practiceQuestionIndex < course.questions.length) showPracticeQuestion();
                        else finishCourse(course);
                    }

                    @Override public void onFirstIncorrect() {
                        LearningStore.recordAnswer(state, false);
                        LearningStore.save(MainActivity.this, state);
                    }

                    @Override public void onExit() {
                        activeCourse = null;
                        LearningStore.save(MainActivity.this, state);
                    }
                });
        dialog.show();
    }

    private String[] optionsForQuestion(Course course, int index) {
        if ("ai".equals(course.id)) {
            String[][] options = {
                    {"Artificial intelligence", "Automated internet", "Applied information", "Automatic interface"},
                    {"Training data", "Wallpaper", "Battery level", "Screen resolution"},
                    {"Verify important answers", "Share passwords", "Copy without checking", "Ignore sources"}
            };
            return options[index];
        }
        if ("math".equals(course.id)) {
            String[][] options = {
                    {"84", "96", "108", "88"},
                    {"10", "12", "15", "16"},
                    {"5", "8", "9", "10"}
            };
            return options[index];
        }
        if ("chinese".equals(course.id)) {
            String[][] options = {
                    {"你好", "再见", "谢谢", "早上"},
                    {"Goodbye", "Thank you", "Good night", "Please"},
                    {"huǒ", "mù", "shuǐ", "shān"}
            };
            return options[index];
        }
        String[][] options = {
                {"java", "rust", "python", "c++"},
                {"static", "class", "main", "return"},
                {"garbage collection", "manual delete", "raii", "global state"}
        };
        return options[index];
    }

    private void finishCourse(Course finished) {
        activeCourse = null;
        boolean firstCompletion = LearningStore.completeCourse(state, finished.id);
        int xp = firstCompletion ? LearningEngine.xpForActivity(finished.activityType) : 0;
        long elapsed = Math.max(1L, (System.currentTimeMillis() - practiceStartedAt) / 1000L);
        LearningStore.recordStudy(this, state, elapsed, xp, finished.title, finished.category);
        Toast.makeText(this,
                firstCompletion ? "Course starter completed · +" + xp + " XP" : "Practice completed · progress saved",
                Toast.LENGTH_LONG).show();
        showingTutor = false;
        renderTab();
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
        showingSchoolStudy = false;
        showingTutor = true;
        renderTab();
    }

    private void openLanguageStudio() {
        activeTab = "Courses";
        showingTutor = false;
        showingAcademicLibrary = false;
        showingSchoolStudy = false;
        showingCodingStudio = false;
        showingLanguageStudio = true;
        renderBottomNavigation();
        renderTab();
    }

    private void renderLanguageStudio() {
        LanguageStudioScreen languageScreen = new LanguageStudioScreen(
                this, state, new LanguageStudioScreen.Listener() {
            @Override public void onBack() {
                showingLanguageStudio = false;
                activeTab = "Courses";
                renderBottomNavigation();
                renderTab();
            }

            @Override public void onAnswer(boolean correct, String languageName,
                                           String prompt, String answer) {
                LearningStore.recordAnswer(state, correct);
                LearningStore.save(MainActivity.this, state);
            }

            @Override public void onSessionCompleted(String languageName, String unitTitle,
                                                     int correctAnswers, long elapsedSeconds) {
                int xp = Math.max(0, correctAnswers) * LearningEngine.xpForActivity(
                        LearningEngine.ACTIVITY_LANGUAGE);
                LearningStore.recordStudy(MainActivity.this, state, elapsedSeconds, xp,
                        languageName + " · " + unitTitle, languageName);
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                Toast.makeText(MainActivity.this,
                        "Language practice complete · +" + xp + " XP", Toast.LENGTH_SHORT).show();
            }

            @Override public void onScriptCompleted(String languageName) {
                int xp = 5;
                LearningStore.recordStudy(MainActivity.this, state, 60L, xp,
                        languageName + " script recognition", "Writing system");
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                Toast.makeText(MainActivity.this, "Script practice · +5 XP", Toast.LENGTH_SHORT).show();
            }
        });
        AppUi.addWrap(screenContent, languageScreen, 0, this);
    }

    private void openCodingStudio() {
        activeTab = "Courses";
        showingTutor = false;
        showingAcademicLibrary = false;
        showingSchoolStudy = false;
        showingLanguageStudio = false;
        showingCodingStudio = true;
        renderBottomNavigation();
        renderTab();
    }

    private void renderCodingStudio() {
        CodingStudioScreen codingScreen = new CodingStudioScreen(
                this, state, new CodingStudioScreen.Listener() {
            @Override public void onBack() {
                showingCodingStudio = false;
                activeTab = "Courses";
                renderBottomNavigation();
                renderTab();
            }

            @Override public void onLessonCompleted(String trackName, String lessonTitle) {
                int xp = LearningEngine.xpForActivity(LearningEngine.ACTIVITY_CODE);
                LearningStore.recordStudy(MainActivity.this, state, 180L, xp,
                        trackName + " · " + lessonTitle, trackName);
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                Toast.makeText(MainActivity.this, "Lesson completed · +" + xp + " XP",
                        Toast.LENGTH_SHORT).show();
            }

            @Override public void onCertificateIssued(String trackName, String certificateId) {
                LearningStore.recordStudy(MainActivity.this, state, 60L, 50,
                        trackName + " completion certificate", "Coding certificate");
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                Toast.makeText(MainActivity.this, "Certificate earned · +" + 50 + " XP",
                        Toast.LENGTH_LONG).show();
            }

            @Override public void onPlacementCompleted(String level, int score) {
                LearningStore.recordStudy(MainActivity.this, state, 60L, 5,
                        "Coding placement quiz", level + " · " + score + "/4");
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
            }
        });
        AppUi.addWrap(screenContent, codingScreen, 0, this);
    }

    private void openAcademicLibrary() {
        activeTab = "Courses";
        showingTutor = false;
        showingSchoolStudy = false;
        showingLanguageStudio = false;
        showingCodingStudio = false;
        showingAcademicLibrary = true;
        renderBottomNavigation();
        renderTab();
    }

    private void renderAcademicLibrary() {
        AcademicLibraryScreen academicScreen = new AcademicLibraryScreen(
                this, state, new AcademicLibraryScreen.Listener() {
            @Override public void onBack() {
                showingAcademicLibrary = false;
                activeTab = "Courses";
                renderBottomNavigation();
                renderTab();
            }

            @Override public void onOpenOfficialSource(String url) {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    startActivity(intent);
                } catch (RuntimeException unavailable) {
                    Toast.makeText(MainActivity.this, "No browser is available to open this source.",
                            Toast.LENGTH_SHORT).show();
                }
            }

            @Override public void onRequestPdfImport(JSONObject metadata) {
                try { state.put("pendingAcademicPdf", metadata); }
                catch (JSONException ignored) { }
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/pdf");
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                try {
                    startActivityForResult(intent, REQUEST_ACADEMIC_PDF);
                } catch (RuntimeException unavailable) {
                    state.remove("pendingAcademicPdf");
                    Toast.makeText(MainActivity.this,
                            "A system PDF picker is not available on this device.",
                            Toast.LENGTH_SHORT).show();
                }
            }

            @Override public void onStudyCompleted(String title, String subject,
                                                   int xp, long seconds) {
                LearningStore.recordStudy(MainActivity.this, state, seconds, xp, title, subject);
                if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                Toast.makeText(MainActivity.this, "Study step completed · +" + xp + " XP",
                        Toast.LENGTH_SHORT).show();
            }
        });
        AppUi.addWrap(screenContent, academicScreen, 0, this);
    }

    private void openSchoolStudy() {
        activeTab = "Courses";
        showingTutor = false;
        showingAcademicLibrary = false;
        showingLanguageStudio = false;
        showingCodingStudio = false;
        showingSchoolStudy = true;
        renderBottomNavigation();
        renderTab();
    }

    private void renderSchoolStudy() {
        JSONObject plan = state.optJSONObject("lastSessionPlan");
        String requestedTopic = plan == null ? "" : plan.optString("topic", "");
        SchoolStudyScreen schoolScreen = new SchoolStudyScreen(
                this,
                state.optString("board", "CBSE"),
                state.optString("schoolClass", "Class 7"),
                requestedTopic,
                new SchoolStudyScreen.Listener() {
                    @Override public void onBack() {
                        showingSchoolStudy = false;
                        showingLanguageStudio = false;
                        activeTab = "Courses";
                        renderBottomNavigation();
                        renderTab();
                    }

                    @Override public void onCorrect(String subject, long elapsedSeconds) {
                        LearningStore.recordAnswer(state, true);
                        int xp = LearningEngine.xpForActivity(LearningEngine.ACTIVITY_SCHOOL);
                        LearningStore.recordStudy(MainActivity.this, state, elapsedSeconds, xp,
                                "School Board Practice", subject);
                        if (xpHeader != null) xpHeader.setText("⚡ " + state.optInt("xp", 0) + " XP");
                        Toast.makeText(MainActivity.this, "Correct answer · +" + xp + " XP",
                                Toast.LENGTH_SHORT).show();
                    }

                    @Override public void onIncorrect() {
                        LearningStore.recordAnswer(state, false);
                        LearningStore.save(MainActivity.this, state);
                    }

                    @Override public void onPreferencesChanged(String board, String schoolClass) {
                        try {
                            state.put("board", board);
                            state.put("schoolClass", schoolClass);
                        } catch (JSONException ignored) { }
                        LearningStore.save(MainActivity.this, state);
                    }
                });
        AppUi.addWrap(screenContent, schoolScreen, 0, this);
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
