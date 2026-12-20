package com.conceptify.learning;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Typeface;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.DateFormat;
import java.util.Date;

final class CodingStudioScreen extends LinearLayout {
    interface Listener {
        void onBack();
        void onLessonCompleted(String trackName, String lessonTitle);
        void onCertificateIssued(String trackName, String certificateId);
        void onPlacementCompleted(String level, int score);
    }

    private static final String[] PLACEMENT_QUESTIONS = {
            "Which structure repeats a set of instructions?",
            "What does a variable do?",
            "Which statement best describes a function?",
            "What should you do first when a test fails?"
    };
    private static final String[][] PLACEMENT_OPTIONS = {
            {"Comment", "Loop", "Image", "Folder"},
            {"Deletes the app", "Stores a value", "Changes the screen", "Installs a package"},
            {"A keyboard shortcut", "A file extension", "A reusable block of logic", "A network cable"},
            {"Delete the project", "Change random lines", "Ignore the test", "Read the error and isolate the failing case"}
    };
    private static final int[] PLACEMENT_ANSWERS = {1, 1, 2, 3};

    private final Activity activity;
    private final JSONObject state;
    private final Listener listener;
    private final LinearLayout content;
    private final Spinner roadmapPicker;
    private final Spinner trackPicker;
    private CodingCatalog.Track[] visibleTracks;
    private String selectedRoadmap = CodingCatalog.ROADMAPS[0];
    private String selectedTrackId;
    private int selectedLesson;
    private boolean pickerInitialising = true;
    private EditText editor;
    private TextView feedback;
    private TextView hint;
    private TextView progressText;
    private final Button[] lessonButtons = new Button[CodingCatalog.lessonCount()];

    CodingStudioScreen(Activity activity, JSONObject state, Listener listener) {
        super(activity);
        this.activity = activity;
        this.state = state;
        this.listener = listener;
        this.selectedTrackId = state.optString("activeCodingTrack", "python");
        setOrientation(VERTICAL);
        setClipChildren(false);
        setClipToPadding(false);
        buildHeader();
        content = AppUi.column(activity);
        content.setClipChildren(false);
        content.setClipToPadding(false);

        LinearLayout selectors = AppUi.row(activity);
        roadmapPicker = makeSpinner(CodingCatalog.ROADMAPS);
        selectors.addView(roadmapPicker, new LayoutParams(0, AppUi.dp(activity, 48), 1));
        trackPicker = makeSpinner(new String[0]);
        LayoutParams trackParams = new LayoutParams(0, AppUi.dp(activity, 48), 1);
        trackParams.leftMargin = AppUi.dp(activity, 7);
        selectors.addView(trackPicker, trackParams);
        AppUi.addWrap(this, selectors, 10, activity);

        roadmapPicker.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (pickerInitialising) return;
                selectedRoadmap = CodingCatalog.ROADMAPS[position];
                refreshTrackPicker();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) { }
        });

        trackPicker.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (pickerInitialising) return;
                if (visibleTracks == null || position < 0 || position >= visibleTracks.length) return;
                selectedTrackId = visibleTracks[position].id;
                selectedLesson = 0;
                try { state.put("activeCodingTrack", selectedTrackId); }
                catch (JSONException ignored) { }
                LearningStore.save(activity, state);
                renderContent();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) { }
        });

        refreshTrackPicker();
        pickerInitialising = false;
        AppUi.addWrap(this, content, 0, activity);
        renderContent();
    }

    private void buildHeader() {
        LinearLayout row = AppUi.row(activity);
        Button back = AppUi.button(activity, "←  Courses", false);
        back.setTextSize(12);
        row.addView(back, new LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, AppUi.dp(activity, 44)));
        back.setOnClickListener(view -> listener.onBack());
        LinearLayout title = AppUi.column(activity);
        AppUi.addWrap(title, AppUi.text(activity, "Coding Studio", 19, AppUi.TEXT, true), 3, activity);
        AppUi.addWrap(title, AppUi.text(activity,
                "Short lessons · code checks · career roadmaps", 10, AppUi.MUTED, false), 0, activity);
        LayoutParams params = new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        params.leftMargin = AppUi.dp(activity, 10);
        row.addView(title, params);
        AppUi.addWrap(this, row, 12, activity);
    }

    private Spinner makeSpinner(String[] options) {
        Spinner spinner = new Spinner(activity);
        ArrayAdapter<String> adapter = new ArrayAdapter<>(activity,
                android.R.layout.simple_spinner_item, options);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinner.setAdapter(adapter);
        spinner.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        spinner.setPadding(AppUi.dp(activity, 7), 0, AppUi.dp(activity, 7), 0);
        return spinner;
    }

    private void refreshTrackPicker() {
        boolean previousInitialising = pickerInitialising;
        pickerInitialising = true;
        visibleTracks = CodingCatalog.forRoadmap(selectedRoadmap);
        String[] names = new String[visibleTracks.length];
        for (int index = 0; index < visibleTracks.length; index++) names[index] = visibleTracks[index].name;
        ArrayAdapter<String> adapter = new ArrayAdapter<>(activity,
                android.R.layout.simple_spinner_item, names);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        trackPicker.setAdapter(adapter);
        int index = CodingCatalog.indexOf(visibleTracks, selectedTrackId);
        if (index < 0 || index >= visibleTracks.length) index = 0;
        selectedTrackId = visibleTracks[index].id;
        trackPicker.setSelection(index);
        try { state.put("activeCodingTrack", selectedTrackId); }
        catch (JSONException ignored) { }
        LearningStore.save(activity, state);
        pickerInitialising = previousInitialising;
        renderContent();
    }

    private void renderContent() {
        content.removeAllViews();
        CodingCatalog.Track track = CodingCatalog.byId(selectedTrackId);
        int completed = CodingLearningEngine.completedLessons(state, track.id);
        LinearLayout hero = AppUi.hero(activity);
        AppUi.addWrap(hero, AppUi.eyebrow(activity, track.category.toUpperCase(java.util.Locale.ROOT)), 4, activity);
        AppUi.addWrap(hero, AppUi.text(activity, track.name, 21, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(hero, AppUi.text(activity, track.description, 11, AppUi.MUTED, false), 8, activity);
        progressText = AppUi.text(activity,
                completed + " / " + CodingCatalog.lessonCount() + " lessons completed · " + CodingLearningEngine.certificateCount(state) + " certificates",
                10, AppUi.CYAN, true);
        AppUi.addWrap(hero, progressText, 6, activity);
        AppUi.addWrap(hero, progressBar(completed * 100 / CodingCatalog.lessonCount()), 0, activity);
        AppUi.addWrap(content, hero, 10, activity);

        LinearLayout actions = AppUi.row(activity);
        Button placement = AppUi.button(activity, "Placement quiz", false);
        Button certificates = AppUi.button(activity, "My certificates", false);
        actions.addView(placement, new LayoutParams(0, AppUi.dp(activity, 45), 1));
        LayoutParams certificateParams = new LayoutParams(0, AppUi.dp(activity, 45), 1);
        certificateParams.leftMargin = AppUi.dp(activity, 7);
        actions.addView(certificates, certificateParams);
        placement.setOnClickListener(view -> startPlacementQuiz(0, 0));
        certificates.setOnClickListener(view -> showCertificates());
        AppUi.addWrap(content, actions, 10, activity);

        renderDailyChallenge(track);


        AppUi.addWrap(content, AppUi.eyebrow(activity, "BITE-SIZED LESSONS · 150 LESSONS ACROSS 25 TRACKS"), 4, activity);
        LinearLayout lessonButtons = AppUi.row(activity);
        for (int index = 0; index < CodingCatalog.lessonCount(); index++) {
            final int lessonIndex = index;
            boolean done = CodingLearningEngine.isLessonComplete(state, track.id, index);
            Button button = AppUi.button(activity,
                    (done ? "✓ " : "") + "Lesson " + (index + 1),
                    selectedLesson == index);
            lessonButtons[index] = button;
            button.setTextSize(10);
            LayoutParams buttonParams = new LayoutParams(0, AppUi.dp(activity, 44), 1);
            buttonParams.setMargins(AppUi.dp(activity, 2), 0, AppUi.dp(activity, 2), 0);
            lessonButtons.addView(button, buttonParams);
            button.setOnClickListener(view -> {
                saveDraft();
                selectedLesson = lessonIndex;
                renderContent();
            });
        }
        AppUi.addWrap(content, lessonButtons, 10, activity);

        int lesson = selectedLesson;
        LinearLayout lessonCard = AppUi.card(activity);
        AppUi.addWrap(lessonCard, AppUi.eyebrow(activity, "LESSON " + (lesson + 1) + " OF " + CodingCatalog.lessonCount() + " · 3–5 MIN"), 4, activity);
        AppUi.addWrap(lessonCard, AppUi.text(activity, CodingCatalog.lessonTitle(track, lesson), 17, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(lessonCard, AppUi.text(activity, CodingCatalog.lessonConcept(track, lesson), 12, AppUi.MUTED, false), 9, activity);
        AppUi.addWrap(lessonCard, AppUi.text(activity, "Your task", 12, AppUi.CYAN, true), 3, activity);
        AppUi.addWrap(lessonCard, AppUi.text(activity, CodingCatalog.lessonTask(track, lesson), 12, AppUi.TEXT, false), 10, activity);
        if (lesson >= 3) {
            renderQuickReviewLesson(track, lesson, lessonCard);
            AppUi.addWrap(content, lessonCard, 0, activity);
            return;
        }

        AppUi.addWrap(lessonCard, AppUi.eyebrow(activity, "CODE EDITOR · " + track.name.toUpperCase(java.util.Locale.ROOT)), 5, activity);
        editor = new EditText(activity);
        editor.setTextSize(12);
        editor.setTypeface(Typeface.MONOSPACE);
        editor.setTextColor(AppUi.TEXT);
        editor.setHintTextColor(AppUi.MUTED);
        editor.setGravity(Gravity.TOP | Gravity.START);
        editor.setMinLines(7);
        editor.setMaxLines(13);
        editor.setSingleLine(false);
        editor.setPadding(AppUi.dp(activity, 12), AppUi.dp(activity, 12),
                AppUi.dp(activity, 12), AppUi.dp(activity, 12));
        editor.setBackground(AppUi.rounded(activity, 0xFF071522, AppUi.BORDER, 12));
        editor.setHint("Write your solution here...");
        editor.setText(loadDraft(track, lesson));
        AppUi.addWrap(lessonCard, editor, 8, activity);

        LinearLayout controls = AppUi.row(activity);
        Button hintButton = AppUi.button(activity, "Code Coach", false);
        Button exampleButton = AppUi.button(activity, "Example", false);
        Button checkButton = AppUi.button(activity, "Check", true);
        Button[] controlButtons = {hintButton, exampleButton, checkButton};
        for (int index = 0; index < controlButtons.length; index++) {
            LayoutParams controlParams = new LayoutParams(0, AppUi.dp(activity, 46), 1);
            controlParams.setMargins(AppUi.dp(activity, index == 0 ? 0 : 4), 0,
                    AppUi.dp(activity, index == controlButtons.length - 1 ? 0 : 4), 0);
            controls.addView(controlButtons[index], controlParams);
        }
        AppUi.addWrap(lessonCard, controls, 8, activity);

        hint = AppUi.text(activity, "", 11, AppUi.AMBER, false);
        hint.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 8),
                AppUi.dp(activity, 10), AppUi.dp(activity, 8));
        hint.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 10));
        hint.setVisibility(GONE);
        AppUi.addWrap(lessonCard, hint, 7, activity);

        feedback = AppUi.text(activity, "", 11, AppUi.MUTED, false);
        AppUi.addWrap(lessonCard, feedback, 0, activity);

        TextView note = AppUi.text(activity,
                "Offline lesson checker: checks the exercise requirement and basic code structure. It does not execute arbitrary code or replace a language compiler.",
                10, AppUi.MUTED, false);
        AppUi.addWrap(lessonCard, note, 8, activity);

        hintButton.setOnClickListener(view -> {
            hint.setText("Code Coach · " + CodingCatalog.debugHelp(track, lesson, editor.getText().toString()));
            hint.setVisibility(VISIBLE);
        });
        exampleButton.setOnClickListener(view -> showExample(track, lesson));
        checkButton.setOnClickListener(view -> validateLesson(track, lesson));
        editor.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence text, int start, int count, int after) { }
            @Override public void onTextChanged(CharSequence text, int start, int before, int count) {
                storeDraft(track, lesson, text.toString());
            }
            @Override public void afterTextChanged(Editable editable) { }
        });
        AppUi.addWrap(content, lessonCard, 0, activity);
    }

    private void renderDailyChallenge(CodingCatalog.Track track) {
        String today = LearningEngine.todayKey();
        boolean completedToday = today.equals(state.optString("codingDailyChallengeDate", ""));
        int focusLesson = (int) ((System.currentTimeMillis() / 86400000L)
                % CodingCatalog.lessonCount());
        if (!CodingLearningEngine.isLessonComplete(state, track.id, focusLesson)) {
            for (int offset = 0; offset < CodingCatalog.lessonCount(); offset++) {
                int candidate = (focusLesson + offset) % CodingCatalog.lessonCount();
                if (!CodingLearningEngine.isLessonComplete(state, track.id, candidate)) {
                    focusLesson = candidate;
                    break;
                }
            }
        }

        LinearLayout daily = AppUi.card(activity);
        AppUi.addWrap(daily, AppUi.eyebrow(activity, "DAILY CODING CHALLENGE"), 4, activity);
        AppUi.addWrap(daily, AppUi.text(activity,
                completedToday ? "Today's challenge completed" : CodingCatalog.lessonTitle(track, focusLesson),
                14, completedToday ? AppUi.GREEN : AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(daily, AppUi.text(activity,
                completedToday
                        ? "Your daily coding activity is recorded. Continue another lesson to build your skills."
                        : "Complete one lesson today to earn XP and record your study streak.",
                10, AppUi.MUTED, false), 8, activity);
        final int dailyLesson = focusLesson;
        Button start = AppUi.button(activity,
                completedToday ? "Choose another lesson" : "Start today's challenge", true);
        start.setOnClickListener(view -> {
            selectedLesson = dailyLesson;
            renderContent();
        });
        AppUi.addWrap(daily, start, 0, activity);
        AppUi.addWrap(content, daily, 0, activity);
    }

    private void recordDailyChallenge(CodingCatalog.Track track) {
        String today = LearningEngine.todayKey();
        if (today.equals(state.optString("codingDailyChallengeDate", ""))) return;
        try {
            state.put("codingDailyChallengeDate", today);
            state.put("codingDailyChallengeTrack", track.id);
        } catch (JSONException ignored) { }
        LearningStore.save(activity, state);
        listener.onLessonCompleted(track.name, "Daily coding challenge");
        Toast.makeText(activity, "Daily challenge completed · bonus XP earned",
                Toast.LENGTH_SHORT).show();
    }

    private void renderQuickReviewLesson(CodingCatalog.Track track, int lesson,
                                         LinearLayout lessonCard) {
        CodingCatalog.QuickCheck quickCheck = CodingCatalog.quickCheck(track, lesson);
        AppUi.addWrap(lessonCard, AppUi.eyebrow(activity, "DEBUG · TEST · APPLY"), 5, activity);
        Button guide = AppUi.button(activity, "Show practical guide", false);
        Button check = AppUi.button(activity, "Check understanding", true);
        AppUi.addWrap(lessonCard, guide, 7, activity);
        AppUi.addWrap(lessonCard, check, 0, activity);

        hint = AppUi.text(activity, "", 11, AppUi.AMBER, false);
        hint.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 8),
                AppUi.dp(activity, 10), AppUi.dp(activity, 8));
        hint.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 10));
        hint.setVisibility(GONE);
        AppUi.addWrap(lessonCard, hint, 7, activity);

        feedback = AppUi.text(activity, "", 11, AppUi.MUTED, false);
        AppUi.addWrap(lessonCard, feedback, 0, activity);

        TextView offlineNote = AppUi.text(activity,
                "Curated offline checkpoint · explanations are stored in the app and are not generated by a connected AI model.",
                10, AppUi.MUTED, false);
        AppUi.addWrap(lessonCard, offlineNote, 8, activity);

        guide.setOnClickListener(view -> {
            hint.setText("Code Coach · " + CodingCatalog.lessonConcept(track, lesson)
                    + "\n\nUse one small example, verify the result and change one thing at a time.");
            hint.setVisibility(VISIBLE);
        });
        check.setOnClickListener(view ->
                startQuickCheck(track, lesson, quickCheck, feedback));
    }

    private void startQuickCheck(CodingCatalog.Track track, int lesson,
                                 CodingCatalog.QuickCheck quickCheck, TextView feedbackView) {
        new AlertDialog.Builder(activity)
                .setTitle(track.name + " · " + CodingCatalog.lessonTitle(track, lesson))
                .setMessage(quickCheck.question)
                .setItems(quickCheck.options, (dialog, selected) -> {
                    if (selected != quickCheck.answerIndex) {
                        feedbackView.setText("Not quite. " + quickCheck.explanation);
                        feedbackView.setTextColor(AppUi.AMBER);
                        new AlertDialog.Builder(activity)
                                .setTitle("Review the concept")
                                .setMessage(quickCheck.explanation)
                                .setPositiveButton("Try again", (retry, which) ->
                                        startQuickCheck(track, lesson, quickCheck, feedbackView))
                                .setNegativeButton("Close", null)
                                .show();
                        return;
                    }

                    boolean firstCompletion = CodingLearningEngine.completeLesson(
                            state, track.id, lesson);
                    LearningStore.save(activity, state);
                    if (firstCompletion) {
                        listener.onLessonCompleted(track.name,
                                CodingCatalog.lessonTitle(track, lesson));
                    }
                    recordDailyChallenge(track);
                    if (lessonButtons[lesson] != null) {
                        lessonButtons[lesson].setText("✓ Lesson " + (lesson + 1));
                    }
                    feedbackView.setText(firstCompletion
                            ? "Correct. " + quickCheck.explanation
                            : "You have already completed this checkpoint. " + quickCheck.explanation);
                    feedbackView.setTextColor(AppUi.GREEN);

                    if (CodingLearningEngine.completedLessons(state, track.id)
                            == CodingCatalog.lessonCount()
                            && !CodingLearningEngine.hasCertificate(state, track.id)) {
                        JSONObject certificate = CodingLearningEngine.issueCertificate(
                                state, track.id, track.name,
                                state.optString("name", "Learner"), System.currentTimeMillis());
                        if (certificate != null) {
                            LearningStore.save(activity, state);
                            listener.onCertificateIssued(track.name, certificate.optString("id", ""));
                            showCertificate(certificate);
                        }
                    }
                    renderProgressOnly(track);
                    Toast.makeText(activity,
                            firstCompletion ? "Lesson completed" : "Checkpoint reviewed",
                            Toast.LENGTH_SHORT).show();
                }).show();
    }

    private void recordDailyChallenge(CodingCatalog.Track track) {
        String today = LearningEngine.todayKey();
        if (today.equals(state.optString("codingDailyChallengeDate", ""))) return;
        try {
            state.put("codingDailyChallengeDate", today);
            state.put("codingDailyChallengeTrack", track.id);
        } catch (JSONException ignored) { }
        LearningStore.save(activity, state);
        listener.onLessonCompleted(track.name, "Daily coding challenge");
        Toast.makeText(activity, "Daily challenge completed · bonus XP earned",
                Toast.LENGTH_SHORT).show();
    }

    private void showExample(CodingCatalog.Track track, int lesson) {
        TextView sample = AppUi.text(activity, track.starterCode[lesson], 12, AppUi.TEXT, false);
        sample.setTypeface(Typeface.MONOSPACE);
        sample.setGravity(Gravity.TOP | Gravity.START);
        sample.setPadding(AppUi.dp(activity, 12), AppUi.dp(activity, 12),
                AppUi.dp(activity, 12), AppUi.dp(activity, 12));
        sample.setBackground(AppUi.rounded(activity, 0xFF071522, AppUi.BORDER, 12));
        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(true);
        scroll.addView(sample, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        new AlertDialog.Builder(activity)
                .setTitle(track.name + " · example solution")
                .setView(scroll)
                .setPositiveButton("Close", null)
                .show();
    }

    private void validateLesson(CodingCatalog.Track track, int lesson) {
        String source = editor == null ? "" : editor.getText().toString();
        storeDraft(track, lesson, source);
        if (!CodingCatalog.validate(track, lesson, source)) {
            feedback.setText("Not complete yet. Check the required syntax and matching brackets, then use the hint for the next step.");
            feedback.setTextColor(AppUi.AMBER);
            hint.setText("Code Coach · " + CodingCatalog.debugHelp(track, lesson, source));
            hint.setVisibility(VISIBLE);
            return;
        }

        boolean firstCompletion = CodingLearningEngine.completeLesson(state, track.id, lesson);
        if (firstCompletion) {
            listener.onLessonCompleted(track.name, CodingCatalog.lessonTitle(track, lesson));
            LearningStore.save(activity, state);
        }
        recordDailyChallenge(track);
        if (lessonButtons[lesson] != null) lessonButtons[lesson].setText("✓ Lesson " + (lesson + 1));
        feedback.setText(firstCompletion
                ? "Lesson check passed. Progress saved."
                : "You have already completed this lesson. You can practise it again.");
        feedback.setTextColor(AppUi.GREEN);

        if (CodingLearningEngine.completedLessons(state, track.id) == CodingCatalog.lessonCount()
                && !CodingLearningEngine.hasCertificate(state, track.id)) {
            JSONObject certificate = CodingLearningEngine.issueCertificate(state, track.id, track.name,
                    state.optString("name", "Learner"), System.currentTimeMillis());
            if (certificate != null) {
                LearningStore.save(activity, state);
                listener.onCertificateIssued(track.name, certificate.optString("id", ""));
                showCertificate(certificate);
            }
        }
        renderProgressOnly(track);
    }

    private ProgressBar progressBar(int value) {
        ProgressBar bar = new ProgressBar(activity, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        bar.setProgress(Math.max(0, Math.min(100, value)));
        bar.setProgressTintList(android.content.res.ColorStateList.valueOf(AppUi.CYAN));
        bar.setProgressBackgroundTintList(android.content.res.ColorStateList.valueOf(0xFF20364B));
        return bar;
    }

    private void renderProgressOnly(CodingCatalog.Track track) {
        int completed = CodingLearningEngine.completedLessons(state, track.id);
        if (progressText != null) {
            progressText.setText(completed + " / " + CodingCatalog.lessonCount() + " lessons completed · "
                    + CodingLearningEngine.certificateCount(state) + " certificates");
        }
    }

    private void storeDraft(CodingCatalog.Track track, int lesson, String code) {
        JSONObject drafts = state.optJSONObject("codingDrafts");
        if (drafts == null) drafts = new JSONObject();
        try {
            drafts.put(track.id + "_lesson_" + lesson, code);
            state.put("codingDrafts", drafts);
        } catch (JSONException ignored) { }
        LearningStore.save(activity, state);
    }

    private String loadDraft(CodingCatalog.Track track, int lesson) {
        JSONObject drafts = state.optJSONObject("codingDrafts");
        if (drafts == null) return "";
        String stored = drafts.optString(track.id + "_lesson_" + lesson, "");
        return stored;
    }

    private void saveDraft() {
        if (editor != null && selectedTrackId != null) {
            storeDraft(CodingCatalog.byId(selectedTrackId), selectedLesson, editor.getText().toString());
        }
    }

    private void startPlacementQuiz(int question, int correct) {
        if (question >= PLACEMENT_QUESTIONS.length) {
            String level = correct >= 3 ? "Intermediate" : "Beginner";
            try { state.put("codingLevel", level); } catch (JSONException ignored) { }
            LearningStore.save(activity, state);
            listener.onPlacementCompleted(level, correct);
            new AlertDialog.Builder(activity)
                    .setTitle("Placement result")
                    .setMessage("Score: " + correct + " / " + PLACEMENT_QUESTIONS.length
                            + "\nRecommended starting level: " + level
                            + "\nYou can still select any language or roadmap.")
                    .setPositiveButton("Continue", null)
                    .show();
            return;
        }
        new AlertDialog.Builder(activity)
                .setTitle("Placement quiz · " + (question + 1) + " of " + PLACEMENT_QUESTIONS.length)
                .setMessage(PLACEMENT_QUESTIONS[question])
                .setItems(PLACEMENT_OPTIONS[question], (dialog, selected) ->
                        startPlacementQuiz(question + 1,
                                correct + (selected == PLACEMENT_ANSWERS[question] ? 1 : 0)))
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void showCertificates() {
        JSONArray certificates = CodingLearningEngine.certificates(state);
        if (certificates.length() == 0) {
            new AlertDialog.Builder(activity)
                    .setTitle("My certificates")
                    .setMessage("Complete all six lessons in a coding track to earn a Conceptify completion certificate.")
                    .setPositiveButton("OK", null)
                    .show();
            return;
        }
        String[] titles = new String[certificates.length()];
        for (int index = 0; index < certificates.length(); index++) {
            JSONObject item = certificates.optJSONObject(index);
            titles[index] = item == null ? "Certificate" :
                    item.optString("trackName", "Course") + " · " + item.optString("id", "");
        }
        new AlertDialog.Builder(activity)
                .setTitle("My certificates")
                .setItems(titles, (dialog, which) -> showCertificate(certificates.optJSONObject(which)))
                .setNegativeButton("Close", null)
                .show();
    }

    private void showCertificate(JSONObject certificate) {
        if (certificate == null) return;
        String learner = certificate.optString("learnerName", "Learner");
        String track = certificate.optString("trackName", "Coding course");
        String id = certificate.optString("id", "");
        long time = certificate.optLong("issuedAt", System.currentTimeMillis());
        String date = DateFormat.getDateInstance(DateFormat.MEDIUM).format(new Date(time));
        new AlertDialog.Builder(activity)
                .setTitle("Conceptify · Completion certificate")
                .setMessage("This recognises that\n\n" + learner
                        + "\n\ncompleted all six starter lessons in\n" + track
                        + "\n\nIssued: " + date + "\nCertificate ID: " + id
                        + "\n\nThis is an in-app learning record, not an accredited qualification.")
                .setPositiveButton("Done", null)
                .show();
    }
}
