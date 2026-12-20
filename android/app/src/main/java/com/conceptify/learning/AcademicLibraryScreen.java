package com.conceptify.learning;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Typeface;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

final class AcademicLibraryScreen extends LinearLayout {
    interface Listener {
        void onBack();
        void onOpenOfficialSource(String url);
        void onRequestPdfImport(JSONObject metadata);
        void onStudyCompleted(String title, String subject, int xp, long seconds);
    }

    private static final String[] TABS = {
            "OVERVIEW", "BOOKS", "RAG TUTOR", "SUBJECT LAB",
            "MATH STEPS", "FLASHCARDS", "QUALITY"
    };

    private final Activity activity;
    private final JSONObject state;
    private final Listener listener;
    private final LinearLayout content;
    private Spinner boardPicker;
    private Spinner yearPicker;
    private Spinner classPicker;
    private Spinner mediumPicker;
    private Spinner subjectPicker;
    private String activeTab = "OVERVIEW";
    private boolean flashcardRevealed;
    private String activeFlashcardId = "";
    private EditText ragQuestion;
    private EditText mathAnswer;
    private TextView mathFeedback;
    private int mathStep;
    private boolean mathComplete;
    private boolean sourceCheckRunning;
    private LinearLayout tabFirst;
    private LinearLayout tabSecond;

    AcademicLibraryScreen(Activity activity, JSONObject state, Listener listener) {
        super(activity);
        this.activity = activity;
        this.state = state;
        this.listener = listener;
        this.mathStep = Math.max(0, Math.min(MathMicroLessonEngine.stepCount() - 1,
                state.optInt("academicMathStep", 0)));
        this.mathComplete = state.optBoolean("academicMathEquationCompleted", false);
        setOrientation(VERTICAL);
        setClipChildren(false);
        setClipToPadding(false);

        buildHeader();
        buildSelectors();
        buildTabs();

        content = AppUi.column(activity);
        content.setClipChildren(false);
        content.setClipToPadding(false);
        AppUi.addWrap(this, content, 0, activity);
        renderContent();
    }

    private void buildHeader() {
        LinearLayout row = AppUi.row(activity);
        Button back = AppUi.button(activity, "←  Courses", false);
        back.setTextSize(12);
        row.addView(back, new LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT,
                AppUi.dp(activity, 44)));
        back.setOnClickListener(view -> listener.onBack());

        LinearLayout title = AppUi.column(activity);
        title.setGravity(Gravity.CENTER_VERTICAL);
        AppUi.addWrap(title, AppUi.text(activity, "Complete Study Library", 18,
                AppUi.TEXT, true), 2, activity);
        AppUi.addWrap(title, AppUi.text(activity,
                "Official sources · verified lessons · grounded revision", 9,
                AppUi.MUTED, false), 0, activity);
        LayoutParams titleParams = new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        titleParams.leftMargin = AppUi.dp(activity, 9);
        row.addView(title, titleParams);
        AppUi.addWrap(this, row, 12, activity);
    }

    private void buildSelectors() {
        LinearLayout first = AppUi.row(activity);
        boardPicker = spinner(AcademicSourceRegistry.boardNames(state));
        yearPicker = spinner(AcademicSourceCatalog.academicYears());
        first.addView(field("BOARD", boardPicker),
                new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        addGap(first, 7);
        first.addView(field("ACADEMIC YEAR", yearPicker),
                new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(this, first, 7, activity);

        LinearLayout second = AppUi.row(activity);
        classPicker = spinner(AcademicSourceCatalog.classes());
        mediumPicker = spinner(AcademicSourceCatalog.mediums());
        second.addView(field("CLASS", classPicker),
                new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        addGap(second, 7);
        second.addView(field("MEDIUM", mediumPicker),
                new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(this, second, 7, activity);

        subjectPicker = spinner(AcademicSourceCatalog.subjects());
        AppUi.addWrap(this, field("SUBJECT", subjectPicker), 7, activity);

        String board = state.optString("board", "CBSE");
        setSelection(boardPicker, board);
        setSelection(yearPicker, state.optString("academicYear",
                AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR));
        setSelection(classPicker, state.optString("schoolClass", "Class 7"));
        setSelection(mediumPicker, state.optString("academicMedium",
                AcademicSourceCatalog.recommendedMedium(AcademicSourceRegistry.boardId(state, board))));
        setSelection(subjectPicker, state.optString("academicSubject", "Mathematics"));

        setSelectionListener(boardPicker, () -> {
            String selectedBoard = selectedBoard();
            setSelection(mediumPicker, state.optString("academicMedium",
                    AcademicSourceCatalog.recommendedMedium(AcademicSourceRegistry.boardId(state, selectedBoard))));
            updatePreferences();
        });
        setSelectionListener(yearPicker, this::updatePreferences);
        setSelectionListener(classPicker, this::updatePreferences);
        setSelectionListener(mediumPicker, this::updatePreferences);
        setSelectionListener(subjectPicker, this::updatePreferences);
    }

    private void setSelectionListener(Spinner spinner, Runnable action) {
        spinner.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener() {
            private boolean initial = true;

            @Override public void onItemSelected(android.widget.AdapterView<?> parent,
                                                 View view, int position, long id) {
                if (initial) {
                    initial = false;
                    return;
                }
                action.run();
            }

            @Override public void onNothingSelected(android.widget.AdapterView<?> parent) { }
        });
    }

    private void updatePreferences() {
        flashcardRevealed = false;
        activeFlashcardId = "";
        try {
            state.put("board", selectedBoard());
            state.put("academicYear", selectedYear());
            state.put("schoolClass", selectedClass());
            state.put("academicMedium", selectedMedium());
            state.put("academicSubject", selectedSubject());
        } catch (JSONException ignored) { }
        LearningStore.save(activity, state);
        renderContent();
    }

    private Spinner spinner(String[] values) {
        ArrayAdapter<String> adapter = new ArrayAdapter<>(activity,
                android.R.layout.simple_spinner_item, values);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        Spinner spinner = new Spinner(activity);
        spinner.setAdapter(adapter);
        spinner.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 11));
        spinner.setPadding(AppUi.dp(activity, 4), AppUi.dp(activity, 2),
                AppUi.dp(activity, 4), AppUi.dp(activity, 2));
        spinner.setMinimumHeight(AppUi.dp(activity, 44));
        return spinner;
    }

    private LinearLayout field(String label, Spinner spinner) {
        LinearLayout column = AppUi.column(activity);
        AppUi.addWrap(column, AppUi.eyebrow(activity, label), 4, activity);
        AppUi.addWrap(column, spinner, 0, activity);
        return column;
    }

    private void addGap(LinearLayout row, int widthDp) {
        row.addView(new View(activity), new LayoutParams(AppUi.dp(activity, widthDp), 1));
    }

    private void setSelection(Spinner spinner, String value) {
        if (spinner == null || value == null) return;
        for (int index = 0; index < spinner.getCount(); index++) {
            if (value.equalsIgnoreCase(String.valueOf(spinner.getItemAtPosition(index)))) {
                spinner.setSelection(index);
                return;
            }
        }
    }

    private String selectedBoard() { return String.valueOf(boardPicker.getSelectedItem()); }
    private String selectedYear() { return String.valueOf(yearPicker.getSelectedItem()); }
    private String selectedClass() { return String.valueOf(classPicker.getSelectedItem()); }
    private String selectedMedium() { return String.valueOf(mediumPicker.getSelectedItem()); }
    private String selectedSubject() { return String.valueOf(subjectPicker.getSelectedItem()); }
    private String selectedBoardId() {
        return AcademicSourceRegistry.boardId(state, selectedBoard());
    }

    private String boardName(String boardId) {
        for (int index = 0; index < AcademicSourceCatalog.boardCount(); index++) {
            AcademicSourceCatalog.Board board = AcademicSourceCatalog.boardAt(index);
            if (board.id.equals(boardId)) return board.name;
        }
        JSONObject custom = AcademicSourceRegistry.findById(state, boardId);
        return custom == null ? "Other State Board" : custom.optString("name", "Other State Board");
    }

    private void buildTabs() {
        tabFirst = AppUi.row(activity);
        addTab(tabFirst, "OVERVIEW", "Overview");
        addTab(tabFirst, "BOOKS", "Books");
        addTab(tabFirst, "RAG TUTOR", "RAG Tutor");
        AppUi.addWrap(this, tabFirst, 8, activity);

        tabSecond = AppUi.row(activity);
        addTab(tabSecond, "SUBJECT LAB", "Subject lab");
        addTab(tabSecond, "MATH STEPS", "Math steps");
        addTab(tabSecond, "FLASHCARDS", "Flashcards");
        addTab(tabSecond, "QUALITY", "Quality review");
        AppUi.addWrap(this, tabSecond, 7, activity);
    }

    private void addTab(LinearLayout row, String key, String label) {
        Button tab = AppUi.button(activity, label, activeTab.equals(key));
        tab.setTextSize(10);
        LayoutParams params = new LayoutParams(0, AppUi.dp(activity, 42), 1);
        params.setMargins(AppUi.dp(activity, 2), 0, AppUi.dp(activity, 2), 0);
        row.addView(tab, params);
        tab.setOnClickListener(view -> {
            activeTab = key;
            refreshTabs();
            renderContent();
        });
    }

    private void refreshTabs() {
        tabFirst.removeAllViews();
        tabSecond.removeAllViews();
        addTab(tabFirst, "OVERVIEW", "Overview");
        addTab(tabFirst, "BOOKS", "Books");
        addTab(tabFirst, "RAG TUTOR", "RAG Tutor");
        addTab(tabSecond, "SUBJECT LAB", "Subject lab");
        addTab(tabSecond, "MATH STEPS", "Math steps");
        addTab(tabSecond, "FLASHCARDS", "Flashcards");
        addTab(tabSecond, "QUALITY", "Quality review");
    }

    private void renderContent() {
        content.removeAllViews();
        if ("BOOKS".equals(activeTab)) renderBooks();
        else if ("RAG TUTOR".equals(activeTab)) renderRagTutor();
        else if ("SUBJECT LAB".equals(activeTab)) renderSubjectLab();
        else if ("MATH STEPS".equals(activeTab)) renderMathSteps();
        else if ("FLASHCARDS".equals(activeTab)) renderFlashcards();
        else if ("QUALITY".equals(activeTab)) renderQualityQueue();
        else renderOverview();
    }

    private void renderOverview() {
        LinearLayout hero = AppUi.hero(activity);
        AppUi.addWrap(hero, AppUi.eyebrow(activity,
                "BOARD · " + selectedYear().toUpperCase(Locale.ROOT)), 4, activity);
        AppUi.addWrap(hero, AppUi.text(activity, selectedBoard(), 20, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(hero, AppUi.text(activity,
                selectedClass() + " · " + selectedMedium() + " · " + selectedSubject(),
                11, AppUi.MUTED, false), 7, activity);
        int latest = AcademicContentStore.count(state, selectedBoardId(), selectedYear(),
                selectedClass(), selectedMedium(), selectedSubject(), "latest");
        int pending = AcademicContentStore.count(state, selectedBoardId(), selectedYear(),
                selectedClass(), selectedMedium(), selectedSubject(), "pending_review");
        LinearLayout stats = AppUi.row(activity);
        metric(stats, String.valueOf(latest), "VERIFIED");
        metric(stats, String.valueOf(pending), "IN REVIEW");
        metric(stats, "1–12", "CLASSES");
        AppUi.addWrap(hero, stats, 5, activity);
        AppUi.addWrap(content, hero, 10, activity);

        LinearLayout hierarchy = AppUi.card(activity);
        AppUi.addWrap(hierarchy, AppUi.text(activity, "Academic content hierarchy", 14,
                AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(hierarchy, AppUi.text(activity,
                "Board → Academic year → Class → Medium → Subject → Chapter → Topic → Micro-lesson → Quiz and practice",
                12, AppUi.CYAN, true), 6, activity);
        AppUi.addWrap(hierarchy, AppUi.text(activity,
                "Every item stores its own board, class, medium, subject, edition, source and review status. Older editions are archived when a newer verified version supersedes them.",
                10, AppUi.MUTED, false), 0, activity);
        AppUi.addWrap(content, hierarchy, 8, activity);

        renderLearningFlowCard();
        renderOfficialSources();

        LinearLayout policy = AppUi.card(activity);
        AppUi.addWrap(policy, AppUi.eyebrow(activity, "COPYRIGHT & SOURCE POLICY"), 4, activity);
        AppUi.addWrap(policy, AppUi.text(activity,
                "Official PDFs open at their original board portal. A PDF selected on this device is registered as a private document reference; it is not uploaded to a server or redistributed. Text enters the searchable library only after the author confirms ownership or written permission and a teacher/editor completes review.",
                11, AppUi.MUTED, false), 0, activity);
        AppUi.addWrap(content, policy, 8, activity);
    }

    private void metric(LinearLayout row, String value, String label) {
        LinearLayout column = AppUi.column(activity);
        AppUi.addWrap(column, AppUi.text(activity, value, 14, AppUi.CYAN, true), 2, activity);
        AppUi.addWrap(column, AppUi.text(activity, label, 8, AppUi.MUTED, true), 0, activity);
        row.addView(column, new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
    }

    private void renderLearningFlowCard() {
        AcademicLearningFlows.Flow flow = AcademicLearningFlows.forSubject(selectedSubject());
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "SUBJECT LEARNING FLOW"), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, flow.title, 15, AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(card, AppUi.text(activity, flow.description, 10, AppUi.MUTED, false), 8, activity);
        for (int index = 0; index < flow.stages.length; index++) {
            LinearLayout row = AppUi.row(activity);
            TextView number = AppUi.text(activity, String.valueOf(index + 1),
                    10, AppUi.CYAN, true);
            number.setGravity(Gravity.CENTER);
            row.addView(number, new LayoutParams(AppUi.dp(activity, 23),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            TextView stage = AppUi.text(activity, flow.stages[index],
                    11, AppUi.TEXT, false);
            row.addView(stage, new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
            AppUi.addWrap(card, row, 7, activity);
        }
        Button open = AppUi.button(activity, "Open guided subject lab", true);
        open.setOnClickListener(view -> {
            activeTab = "SUBJECT LAB";
            refreshTabs();
            renderContent();
        });
        AppUi.addWrap(card, open, 8, activity);
        AppUi.addWrap(content, card, 8, activity);
    }

    private void renderOfficialSources() {
        AppUi.addWrap(content, AppUi.eyebrow(activity, "OFFICIAL BOARD SOURCES"), 5, activity);
        LinearLayout actions = AppUi.row(activity);
        Button addBoard = AppUi.button(activity, "＋ Add board", false);
        Button checkSources = AppUi.button(activity, "Check for updates", true);
        actions.addView(addBoard, new LayoutParams(0, AppUi.dp(activity, 44), 1));
        LayoutParams checkParams = new LayoutParams(0, AppUi.dp(activity, 44), 1);
        checkParams.leftMargin = AppUi.dp(activity, 7);
        actions.addView(checkSources, checkParams);
        AppUi.addWrap(content, actions, 6, activity);
        addBoard.setOnClickListener(view -> showAddBoardDialog());
        checkSources.setOnClickListener(view -> checkOfficialSources(true));

        AcademicSourceCatalog.OfficialSource[] sources =
                AcademicSourceCatalog.sourcesForBoard(selectedBoardId());
        for (AcademicSourceCatalog.OfficialSource source : sources) {
            renderOfficialSourceCard(source.id, source.title, source.description,
                    source.url, source.coverage + " · " + source.editionLabel);
        }
        JSONObject customBoard = AcademicSourceRegistry.findById(state, selectedBoardId());
        if (customBoard != null) {
            renderOfficialSourceCard("custom_" + selectedBoardId(),
                    customBoard.optString("name", "State board") + " official portal",
                    "Custom board portal registered by the learner or editor. Verify the board, academic session and individual PDF edition on the authority website.",
                    customBoard.optString("officialUrl", ""),
                    "Custom official source · " + selectedYear());
        }
        if (sources.length == 0 && customBoard == null) {
            AppUi.addWrap(content, AppUi.text(activity,
                    "No official portal is registered for this board. Add the board name and its verified HTTPS authority URL.",
                    11, AppUi.MUTED, false), 0, activity);
        }
        checkOfficialSources(false);
    }

    private void renderOfficialSourceCard(String sourceId, String title,
                                          String description, String url, String coverage) {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.text(activity, title, 13, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, description, 10, AppUi.MUTED, false), 6, activity);
        AppUi.addWrap(card, AppUi.text(activity, coverage, 9, AppUi.CYAN, true), 5, activity);
        JSONObject check = AcademicSourceMonitor.status(state, sourceId);
        if (check != null) {
            long checkedAt = check.optLong("checkedAt", 0L);
            String date = checkedAt <= 0L ? "Not checked" : new SimpleDateFormat(
                    "dd MMM yyyy, HH:mm", Locale.getDefault()).format(new Date(checkedAt));
            String marker = check.optBoolean("possibleUpdate", false)
                    ? " · POSSIBLE UPDATE" : check.optBoolean("reachable", false)
                    ? " · reachable" : " · check failed";
            AppUi.addWrap(card, AppUi.text(activity,
                    "Last checked: " + date + marker + "\n" + check.optString("message", ""),
                    9, check.optBoolean("possibleUpdate", false) ? AppUi.AMBER : AppUi.MUTED, false),
                    5, activity);
        }
        Button open = AppUi.button(activity, "Open official source", false);
        open.setOnClickListener(view -> listener.onOpenOfficialSource(url));
        AppUi.addWrap(card, open, 0, activity);
        AppUi.addWrap(content, card, 8, activity);
    }

    private void showAddBoardDialog() {
        EditText name = input("Board name (for example, Bihar Board)", false);
        EditText url = input("Official HTTPS board portal URL", false);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "Add boards that are not in the starter directory. Use the board's own official website, not a coaching or third-party mirror.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, name, 6, activity);
        AppUi.addWrap(form, url, 6, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Add a state / examination board")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save board", (dialog, which) -> {
                    JSONObject created = AcademicSourceRegistry.addBoard(state,
                            name.getText().toString(), url.getText().toString());
                    if (created == null) {
                        Toast.makeText(activity,
                                "Enter a new board name and a valid HTTPS official portal URL.",
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    String boardName = created.optString("name", "");
                    try { state.put("board", boardName); }
                    catch (JSONException ignored) { }
                    boardPicker.setAdapter(new ArrayAdapter<>(activity,
                            android.R.layout.simple_spinner_item,
                            AcademicSourceRegistry.boardNames(state)));
                    setSelection(boardPicker, boardName);
                    updatePreferences();
                    Toast.makeText(activity, "Board added. Its portal will be checked for change signals.",
                            Toast.LENGTH_LONG).show();
                }).show();
    }

    private static final class SourceDescriptor {
        final String id;
        final String title;
        final String url;
        SourceDescriptor(String id, String title, String url) {
            this.id = id;
            this.title = title;
            this.url = url;
        }
    }

    private void checkOfficialSources(boolean force) {
        if (sourceCheckRunning) return;
        List<SourceDescriptor> sources = new ArrayList<>();
        for (AcademicSourceCatalog.OfficialSource source
                : AcademicSourceCatalog.sourcesForBoard(selectedBoardId())) {
            sources.add(new SourceDescriptor(source.id, source.title, source.url));
        }
        JSONObject customBoard = AcademicSourceRegistry.findById(state, selectedBoardId());
        if (customBoard != null) {
            sources.add(new SourceDescriptor("custom_" + selectedBoardId(),
                    customBoard.optString("name", "Custom board"),
                    customBoard.optString("officialUrl", "")));
        }
        List<SourceDescriptor> toCheck = new ArrayList<>();
        long now = System.currentTimeMillis();
        for (SourceDescriptor source : sources) {
            if (force || AcademicSourceMonitor.shouldCheck(state, source.id, now)) {
                toCheck.add(source);
            }
        }
        if (toCheck.isEmpty()) return;
        sourceCheckRunning = true;
        Thread worker = new Thread(() -> {
            int reachable = 0;
            int changed = 0;
            for (SourceDescriptor source : toCheck) {
                AcademicSourceMonitor.Result result = AcademicSourceMonitor.check(
                        state, source.id, source.title, source.url);
                if (result.reachable) reachable++;
                if (result.possibleUpdate) changed++;
            }
            final int reachableCount = reachable;
            final int changedCount = changed;
            activity.runOnUiThread(() -> {
                sourceCheckRunning = false;
                LearningStore.save(activity, state);
                if (force) {
                    Toast.makeText(activity,
                            "Checked " + toCheck.size() + " portal(s): "
                                    + reachableCount + " reachable · " + changedCount
                                    + " possible update(s). Verify changes on the official website.",
                            Toast.LENGTH_LONG).show();
                }
                renderContent();
            });
        }, "Conceptify-Official-Source-Check");
        worker.setDaemon(true);
        worker.start();
    }

    private void renderBooks() {
        LinearLayout intro = AppUi.card(activity);
        AppUi.addWrap(intro, AppUi.text(activity, "Versioned books and lesson library", 15,
                AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(intro, AppUi.text(activity,
                "Register an official PDF reference. If you own the text or have written indexing permission, selectable PDF text can be extracted locally into page-tagged chunks. Scanned PDFs need OCR, which is not included. Every chunk still needs proofreading and teacher approval before RAG.",
                10, AppUi.MUTED, false), 8, activity);
        LinearLayout buttons = AppUi.row(activity);
        Button pdf = AppUi.button(activity, "Register PDF", false);
        Button lesson = AppUi.button(activity, "Add lesson text", true);
        buttons.addView(pdf, new LayoutParams(0, AppUi.dp(activity, 46), 1));
        LayoutParams lessonParams = new LayoutParams(0, AppUi.dp(activity, 46), 1);
        lessonParams.leftMargin = AppUi.dp(activity, 7);
        buttons.addView(lesson, lessonParams);
        AppUi.addWrap(intro, buttons, 0, activity);
        pdf.setOnClickListener(view -> requestPdfImport());
        lesson.setOnClickListener(view -> showAddLessonDialog());
        AppUi.addWrap(content, intro, 8, activity);

        JSONArray documents = AcademicContentStore.documents(state);
        int displayed = 0;
        for (int index = documents.length() - 1; index >= 0; index--) {
            JSONObject document = documents.optJSONObject(index);
            if (document == null || !AcademicContentStore.matches(document, selectedBoardId(),
                    selectedYear(), selectedClass(), selectedMedium(), selectedSubject())) continue;
            renderDocumentCard(document);
            displayed++;
        }
        if (displayed == 0) {
            LinearLayout empty = AppUi.card(activity);
            AppUi.addWrap(empty, AppUi.text(activity, "No content registered for this selection", 13,
                    AppUi.TEXT, true), 4, activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    "Start with the official source link, then add authorised teacher-authored notes or a PDF reference for this exact board, year, class, medium and subject.",
                    10, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, empty, 0, activity);
        }
    }

    private void renderDocumentCard(JSONObject document) {
        LinearLayout card = AppUi.card(activity);
        String status = document.optString("sourceStatus", "pending_verification");
        int statusColor = "latest".equals(status) ? AppUi.GREEN
                : "archived".equals(status) ? AppUi.MUTED : AppUi.AMBER;
        AppUi.addWrap(card, AppUi.eyebrow(activity,
                status.replace('_', ' ').toUpperCase(Locale.ROOT)), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                document.optString("title", "Academic document"), 14, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                document.optString("board", "") + " · " + document.optString("academicYear", "")
                        + " · " + document.optString("schoolClass", "")
                        + " · " + document.optString("medium", "")
                        + " · " + document.optString("subject", ""),
                9, AppUi.MUTED, false), 6, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                "Difficulty: " + document.optString("difficulty", "Medium"),
                9, AppUi.MUTED, true), 3, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                document.optString("sourceType", "").replace('-', ' ')
                        + " · " + document.optString("licenseStatus", "").replace('_', ' '),
                9, statusColor, true), 6, activity);
        if (!document.optString("sha256", "").isEmpty()) {
            AppUi.addWrap(card, AppUi.text(activity,
                    "SHA-256: " + document.optString("sha256", ""),
                    8, AppUi.MUTED, false), 5, activity);
        }
        JSONArray chunks = AcademicContentStore.chunks(document);
        AppUi.addWrap(card, AppUi.text(activity,
                chunks.length() + " text chunks · "
                        + (document.optBoolean("retrievable", false) ? "eligible for grounded retrieval" : "not yet available to RAG"),
                9, AppUi.MUTED, true), 6, activity);
        if (document.optInt("pageCount", 0) > 0) {
            AppUi.addWrap(card, AppUi.text(activity,
                    "PDF pages: " + document.optInt("pageCount", 0)
                            + " · Text pages: " + document.optInt("extractedPages", 0)
                            + " · Extracted characters: " + document.optInt("extractedCharacters", 0),
                    9, AppUi.MUTED, false), 4, activity);
        }
        if ("archived".equals(status)) {
            Button restore = AppUi.button(activity, "Keep archived", false);
            restore.setEnabled(false);
            AppUi.addWrap(card, restore, 0, activity);
        } else {
            LinearLayout actions = AppUi.row(activity);
            Button review = AppUi.button(activity, "Quality review", false);
            Button archive = AppUi.button(activity, "Archive version", false);
            actions.addView(review, new LayoutParams(0, AppUi.dp(activity, 43), 1));
            LayoutParams archiveParams = new LayoutParams(0, AppUi.dp(activity, 43), 1);
            archiveParams.leftMargin = AppUi.dp(activity, 7);
            actions.addView(archive, archiveParams);
            review.setOnClickListener(view -> {
                activeTab = "QUALITY";
                refreshTabs();
                renderContent();
            });
            archive.setOnClickListener(view -> new AlertDialog.Builder(activity)
                    .setTitle("Archive this version?")
                    .setMessage("This document will no longer be eligible for RAG retrieval. The version and its audit history will remain stored.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Archive", (dialog, which) -> {
                        boolean archived = AcademicContentStore.archiveDocument(
                                state, document.optString("id", ""));
                        LearningStore.save(activity, state);
                        Toast.makeText(activity, archived ? "Version archived" : "Could not archive version",
                                Toast.LENGTH_SHORT).show();
                        renderContent();
                    }).show());
            AppUi.addWrap(card, actions, 0, activity);
        }
        AppUi.addWrap(content, card, 8, activity);
    }

    private void requestPdfImport() {
        EditText title = input("Book or syllabus title", false);
        EditText edition = input("Edition or document label (optional)", false);
        EditText chapter = input("Chapter / syllabus section (optional)", false);
        EditText sourceUrl = input("Official document page URL (optional)", false);
        Spinner pdfDifficulty = spinner(new String[]{"Easy", "Medium", "Board Exam Level"});
        CheckBox permission = new CheckBox(activity);
        permission.setText("I own this document or have written permission to extract and index its text. Publicly downloadable does not automatically mean reusable.");
        permission.setTextColor(AppUi.TEXT);
        permission.setTextSize(11);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "The PDF will stay as a reference to the selected document on this device. It will not be copied to a server or published by Conceptify.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, title, 7, activity);
        AppUi.addWrap(form, edition, 7, activity);
        AppUi.addWrap(form, chapter, 7, activity);
        AppUi.addWrap(form, sourceUrl, 7, activity);
        AppUi.addWrap(form, field("CONTENT DIFFICULTY", pdfDifficulty), 7, activity);
        AppUi.addWrap(form, permission, 7, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Register official PDF reference")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Choose PDF", (dialog, which) -> {
                    if (title.getText().toString().trim().isEmpty()) {
                        Toast.makeText(activity, "Enter the document title first", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    JSONObject metadata = AcademicContentStore.metadata(state, selectedBoard(),
                            selectedYear(), selectedClass(), selectedMedium(),
                            selectedSubject(), edition.getText().toString());
                    try {
                        metadata.put("bookTitle", title.getText().toString().trim());
                        metadata.put("chapter", chapter.getText().toString().trim());
                        metadata.put("sourceUrl", sourceUrl.getText().toString().trim());
                        metadata.put("sourceId", selectedBoardId());
                        metadata.put("sourceStatus", "pending_verification");
                        metadata.put("difficulty", String.valueOf(pdfDifficulty.getSelectedItem()));
                        metadata.put("permissionConfirmed", permission.isChecked());
                    } catch (JSONException ignored) { }
                    listener.onRequestPdfImport(metadata);
                }).show();
    }

    private void showAddLessonDialog() {
        EditText title = input("Lesson title", false);
        EditText chapter = input("Chapter name or chapter ID", false);
        EditText topic = input("Topic / micro-lesson", false);
        EditText sourceTitle = input("Source title (teacher notes / permitted resource)", false);
        EditText sourceUrl = input("Official/source URL (optional)", false);
        EditText author = input("Teacher / editor name", false);
        EditText canonicalTerms = input("Canonical textbook spellings (comma-separated, optional)", true);
        canonicalTerms.setMinLines(2);
        Spinner difficulty = spinner(new String[]{"Easy", "Medium", "Board Exam Level"});
        EditText body = input("Original or authorised lesson text", true);
        EditText quizQuestion = input("Optional source-based MCQ question", true);
        EditText optionA = input("Option A", false);
        EditText optionB = input("Option B", false);
        EditText optionC = input("Option C", false);
        EditText optionD = input("Option D", false);
        Spinner correctOption = spinner(new String[]{"A", "B", "C", "D"});
        EditText quizHint = input("Hint for a wrong attempt (optional)", true);
        EditText quizExplanation = input("Explanation shown after a correct answer", true);
        body.setMinLines(7);
        body.setMaxLines(12);
        body.setTypeface(Typeface.DEFAULT);
        CheckBox permission = new CheckBox(activity);
        permission.setText("I created this material or have written permission to store and use this text.");
        permission.setTextColor(AppUi.TEXT);
        permission.setTextSize(11);

        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "Use original teacher-authored explanations or text that you have permission to index. Do not paste an entire copyrighted textbook.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, title, 6, activity);
        AppUi.addWrap(form, chapter, 6, activity);
        AppUi.addWrap(form, topic, 6, activity);
        AppUi.addWrap(form, sourceTitle, 6, activity);
        AppUi.addWrap(form, sourceUrl, 6, activity);
        AppUi.addWrap(form, author, 6, activity);
        AppUi.addWrap(form, canonicalTerms, 6, activity);
        AppUi.addWrap(form, field("DIFFICULTY", difficulty), 6, activity);
        AppUi.addWrap(form, body, 6, activity);
        AppUi.addWrap(form, AppUi.eyebrow(activity, "OPTIONAL · ONE MCQ FOR THIS MICRO-LESSON"), 8, activity);
        AppUi.addWrap(form, quizQuestion, 5, activity);
        AppUi.addWrap(form, optionA, 5, activity);
        AppUi.addWrap(form, optionB, 5, activity);
        AppUi.addWrap(form, optionC, 5, activity);
        AppUi.addWrap(form, optionD, 5, activity);
        AppUi.addWrap(form, field("CORRECT ANSWER", correctOption), 5, activity);
        AppUi.addWrap(form, quizHint, 5, activity);
        AppUi.addWrap(form, quizExplanation, 5, activity);
        AppUi.addWrap(form, permission, 5, activity);
        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(true);
        scroll.addView(form, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        new AlertDialog.Builder(activity)
                .setTitle("Add authorised micro-lesson")
                .setView(scroll)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save for review", (dialog, which) -> {
                    String quizText = quizQuestion.getText().toString().trim();
                    String[] quizOptions = {
                            optionA.getText().toString(), optionB.getText().toString(),
                            optionC.getText().toString(), optionD.getText().toString()
                    };
                    boolean anyOption = false;
                    for (String value : quizOptions) anyOption |= !value.trim().isEmpty();
                    if (!quizText.isEmpty()) {
                        for (String value : quizOptions) {
                            if (value.trim().isEmpty()) {
                                Toast.makeText(activity,
                                        "Fill all four options or remove the optional MCQ question.",
                                        Toast.LENGTH_LONG).show();
                                return;
                            }
                        }
                    } else if (anyOption) {
                        Toast.makeText(activity,
                                "Enter an MCQ question or clear all four answer options.",
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    JSONObject metadata = AcademicContentStore.metadata(state, selectedBoard(),
                            selectedYear(), selectedClass(), selectedMedium(),
                            selectedSubject(), selectedYear());
                    try {
                        metadata.put("difficulty", String.valueOf(difficulty.getSelectedItem()));
                    } catch (JSONException ignored) { }
                    JSONObject saved = AcademicContentStore.addTeacherLesson(state, metadata,
                            title.getText().toString(), chapter.getText().toString(),
                            topic.getText().toString(), body.getText().toString(),
                            author.getText().toString(), sourceTitle.getText().toString(),
                            sourceUrl.getText().toString(), permission.isChecked(),
                            canonicalTerms.getText().toString());
                    if (saved == null) {
                        Toast.makeText(activity,
                                "Confirm content rights and enter a title plus lesson text (maximum 24,000 characters).",
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    try {
                        saved.put("chapter", chapter.getText().toString().trim());
                        state.put("academicLibraryLastAdded", saved.optString("id", ""));
                    } catch (JSONException ignored) { }
                    if (!quizText.isEmpty()) {
                        JSONObject chunk = AcademicContentStore.pendingChunk(saved);
                        boolean attached = AcademicContentStore.attachQuiz(state,
                                saved.optString("id", ""), chunk == null ? "" : chunk.optString("id", ""),
                                quizText, quizOptions, correctOption.getSelectedItemPosition(),
                                quizExplanation.getText().toString());
                        if (!attached) {
                            Toast.makeText(activity,
                                    "Lesson saved, but its MCQ could not be attached. Reopen the lesson and check its options.",
                                    Toast.LENGTH_LONG).show();
                        } else if (chunk != null) {
                            try { chunk.getJSONObject("quiz").put("hint", quizHint.getText().toString().trim()); }
                            catch (JSONException ignored) { }
                        }
                    }
                    LearningStore.save(activity, state);
                    Toast.makeText(activity, "Lesson saved · proofreading and teacher review required",
                            Toast.LENGTH_LONG).show();
                    activeTab = "QUALITY";
                    refreshTabs();
                    renderContent();
                }).show();
    }

    private EditText input(String hint, boolean multiline) {
        EditText edit = new EditText(activity);
        edit.setHint(hint);
        edit.setTextSize(12);
        edit.setTextColor(AppUi.TEXT);
        edit.setHintTextColor(AppUi.MUTED);
        edit.setPadding(AppUi.dp(activity, 11), AppUi.dp(activity, 9),
                AppUi.dp(activity, 11), AppUi.dp(activity, 9));
        edit.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 11));
        edit.setSingleLine(!multiline);
        edit.setInputType(InputType.TYPE_CLASS_TEXT | (multiline
                ? InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
                : InputType.TYPE_TEXT_FLAG_CAP_SENTENCES));
        return edit;
    }

    private void renderRagTutor() {
        LinearLayout intro = AppUi.card(activity);
        AppUi.addWrap(intro, AppUi.eyebrow(activity, "RETRIEVAL-AUGMENTED GENERATION · RAG"), 4, activity);
        AppUi.addWrap(intro, AppUi.text(activity, "Ask from approved study material", 15,
                AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(intro, AppUi.text(activity,
                "The retriever searches only teacher-verified passages matching the selected board, academic year, class, medium and subject. The current APK shows retrieved evidence and a grounded prompt contract; a secure server-side LLM provider is not connected yet.",
                10, AppUi.MUTED, false), 8, activity);
        ragQuestion = input("Ask a question from this subject...", true);
        ragQuestion.setMinLines(3);
        ragQuestion.setMaxLines(5);
        AppUi.addWrap(intro, ragQuestion, 7, activity);
        Button search = AppUi.button(activity, "Retrieve verified source passages", true);
        AppUi.addWrap(intro, search, 0, activity);
        AppUi.addWrap(content, intro, 8, activity);
        search.setOnClickListener(view -> runRetrieval());
    }

    private void runRetrieval() {
        String question = ragQuestion == null ? "" : ragQuestion.getText().toString().trim();
        if (question.isEmpty()) {
            Toast.makeText(activity, "Enter a study question first", Toast.LENGTH_SHORT).show();
            return;
        }
        AcademicRagEngine.Filters filters = new AcademicRagEngine.Filters(
                selectedBoardId(), selectedYear(), selectedClass(), selectedMedium(), selectedSubject());
        List<AcademicRagEngine.Passage> passages =
                AcademicRagEngine.retrieve(state, question, filters, 5);
        LinearLayout results = AppUi.card(activity);
        AppUi.addWrap(results, AppUi.eyebrow(activity, "SOURCE RETRIEVAL"), 4, activity);
        if (passages.isEmpty()) {
            AppUi.addWrap(results, AppUi.text(activity, AcademicRagEngine.noEvidenceMessage(),
                    11, AppUi.AMBER, false), 0, activity);
        } else {
            AppUi.addWrap(results, AppUi.text(activity,
                    passages.size() + " approved passage(s) retrieved for the selected curriculum.",
                    10, AppUi.GREEN, true), 8, activity);
            for (AcademicRagEngine.Passage passage : passages) {
                LinearLayout passageCard = AppUi.column(activity);
                AppUi.addWrap(passageCard, AppUi.text(activity, passage.title + " · " + passage.topic,
                        12, AppUi.TEXT, true), 4, activity);
                AppUi.addWrap(passageCard, AppUi.text(activity, passage.text,
                        11, AppUi.MUTED, false), 5, activity);
                AppUi.addWrap(passageCard, AppUi.text(activity, passage.citation(),
                        9, AppUi.CYAN, true), 0, activity);
                AppUi.addWrap(results, passageCard, 8, activity);
            }
            Button prompt = AppUi.button(activity, "Show secure LLM prompt contract", false);
            prompt.setOnClickListener(view -> showPromptContract(question, passages));
            AppUi.addWrap(results, prompt, 0, activity);
        }
        AppUi.addWrap(content, results, 8, activity);
    }

    private void showPromptContract(String question, List<AcademicRagEngine.Passage> passages) {
        TextView prompt = AppUi.text(activity,
                AcademicRagEngine.buildGroundedPrompt(question, passages),
                10, AppUi.TEXT, false);
        prompt.setTypeface(Typeface.MONOSPACE);
        prompt.setTextIsSelectable(true);
        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(true);
        scroll.addView(prompt, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        new AlertDialog.Builder(activity)
                .setTitle("Server-side tutor contract")
                .setView(scroll)
                .setPositiveButton("Close", null)
                .show();
    }

    private void renderSubjectLab() {
        AcademicLearningFlows.Flow flow = AcademicLearningFlows.forSubject(selectedSubject());
        LinearLayout intro = AppUi.card(activity);
        AppUi.addWrap(intro, AppUi.eyebrow(activity,
                AcademicSourceCatalog.subjectGroup(selectedSubject()) + " · VERIFIED CURRICULUM"),
                4, activity);
        AppUi.addWrap(intro, AppUi.text(activity, flow.title, 17, AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(intro, AppUi.text(activity,
                "Lessons below are shown only when a teacher/editor has approved their source and the exact board, year, class, medium and subject match.",
                10, AppUi.MUTED, false), 8, activity);
        for (int index = 0; index < flow.stages.length; index++) {
            AppUi.addWrap(intro, AppUi.text(activity,
                    (index + 1) + ". " + flow.stages[index], 11, AppUi.TEXT, false),
                    5, activity);
        }
        if ("Mathematics".equals(selectedSubject())
                || "Applied Mathematics".equals(selectedSubject())) {
            Button math = AppUi.button(activity, "Open hint-first Maths steps", true);
            math.setOnClickListener(view -> {
                activeTab = "MATH STEPS";
                refreshTabs();
                renderContent();
            });
            AppUi.addWrap(intro, math, 8, activity);
        } else if ("Social Science".equals(selectedSubject())
                || "History".equals(selectedSubject())
                || "Geography".equals(selectedSubject())
                || "Civics".equals(selectedSubject())
                || "Economics".equals(selectedSubject())
                || "Political Science".equals(selectedSubject())) {
            Button flashcards = AppUi.button(activity, "Open timeline / definition flashcards", false);
            flashcards.setOnClickListener(view -> {
                activeTab = "FLASHCARDS";
                refreshTabs();
                renderContent();
            });
            AppUi.addWrap(intro, flashcards, 8, activity);
        }
        AppUi.addWrap(content, intro, 8, activity);

        List<JSONObject[]> lessons = AcademicContentStore.verifiedChunks(state,
                selectedBoardId(), selectedYear(), selectedClass(), selectedMedium(), selectedSubject());
        if (lessons.isEmpty()) {
            LinearLayout empty = AppUi.card(activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    "No verified micro-lessons are available for this selection yet.",
                    14, AppUi.TEXT, true), 5, activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    "Open Books, add an original or licensed micro-lesson, run proofreading, and complete the teacher/editor approval. Unverified text is deliberately excluded from student lessons and RAG.",
                    10, AppUi.MUTED, false), 0, activity);
            Button add = AppUi.button(activity, "Open Books and add a micro-lesson", true);
            add.setOnClickListener(view -> {
                activeTab = "BOOKS";
                refreshTabs();
                renderContent();
            });
            AppUi.addWrap(empty, add, 8, activity);
            AppUi.addWrap(content, empty, 0, activity);
            return;
        }

        AppUi.addWrap(content, AppUi.eyebrow(activity,
                lessons.size() + " VERIFIED MICRO-LESSON(S)"), 5, activity);
        for (JSONObject[] pair : lessons) {
            JSONObject document = pair[0];
            JSONObject chunk = pair[1];
            LinearLayout card = AppUi.card(activity);
            AppUi.addWrap(card, AppUi.text(activity,
                    document.optString("title", "Verified lesson") + " · "
                            + chunk.optString("topic", ""),
                    14, AppUi.TEXT, true), 5, activity);
            String page = chunk.optInt("pageStart", 0) > 0
                    ? " · page " + chunk.optInt("pageStart", 0) : "";
            AppUi.addWrap(card, AppUi.text(activity,
                    chunk.optString("chapter", "") + page + " · "
                            + document.optString("edition", document.optString("academicYear", "")),
                    9, AppUi.CYAN, true), 6, activity);
            AppUi.addWrap(card, AppUi.text(activity,
                    "Difficulty: " + document.optString("difficulty",
                            chunk.optString("difficulty", "Medium")),
                    9, AppUi.MUTED, true), 4, activity);
            AppUi.addWrap(card, AppUi.text(activity, chunk.optString("text", ""),
                    11, AppUi.TEXT, false), 8, activity);

            JSONObject quiz = chunk.optJSONObject("quiz");
            if (quiz != null) {
                String chunkId = chunk.optString("id", "");
                if (AcademicContentStore.quizCompleted(state, chunkId)) {
                    AppUi.addWrap(card, AppUi.text(activity,
                            "✓ Practice question completed", 10, AppUi.GREEN, true), 0, activity);
                } else {
                    Button startQuiz = AppUi.button(activity, "Start source-based MCQ", true);
                    startQuiz.setOnClickListener(view -> runApprovedLessonQuiz(document, chunk, quiz));
                    AppUi.addWrap(card, startQuiz, 0, activity);
                }
            } else {
                AppUi.addWrap(card, AppUi.text(activity,
                        "This verified lesson has no teacher-authored MCQ yet. An editor can add one in Books when creating the next micro-lesson.",
                        10, AppUi.MUTED, false), 0, activity);
            }

            if ("English".equals(selectedSubject()) || "Hindi".equals(selectedSubject())
                    || "Sanskrit".equals(selectedSubject()) || "Urdu".equals(selectedSubject())) {
                renderWritingPractice(card, chunk);
            }
            AppUi.addWrap(content, card, 8, activity);
        }
    }

    private void runApprovedLessonQuiz(JSONObject document, JSONObject chunk, JSONObject quiz) {
        JSONArray optionsArray = quiz.optJSONArray("options");
        if (optionsArray == null || optionsArray.length() != 4) {
            Toast.makeText(activity, "This lesson's MCQ data is incomplete.", Toast.LENGTH_SHORT).show();
            return;
        }
        String[] options = new String[4];
        for (int index = 0; index < 4; index++) options[index] = optionsArray.optString(index, "");
        int answerIndex = quiz.optInt("answerIndex", -1);
        String chunkId = chunk.optString("id", "");
        new AlertDialog.Builder(activity)
                .setTitle(document.optString("title", "Lesson check"))
                .setMessage(quiz.optString("question", "Choose the correct answer."))
                .setItems(options, (dialog, selected) -> {
                    if (selected != answerIndex) {
                        String hint = quiz.optString("hint", "");
                        new AlertDialog.Builder(activity)
                                .setTitle("Try the source again")
                                .setMessage(hint.isEmpty()
                                        ? "That is not correct yet. Read the verified lesson above and try again. The answer is not revealed on a wrong attempt."
                                        : hint)
                                .setPositiveButton("Try again", (retry, which) ->
                                        runApprovedLessonQuiz(document, chunk, quiz))
                                .setNegativeButton("Close", null)
                                .show();
                        return;
                    }
                    boolean first = AcademicContentStore.markQuizCompleted(state, chunkId);
                    LearningStore.save(activity, state);
                    if (first) listener.onStudyCompleted(
                            document.optString("title", "Subject lesson"),
                            selectedSubject(), 15, 60L);
                    String explanation = quiz.optString("explanation",
                            "Correct. Your answer matches the verified lesson.");
                    new AlertDialog.Builder(activity)
                            .setTitle("Correct answer")
                            .setMessage(explanation + "\n\n"
                                    + chunk.optString("sourceTitle", document.optString("title", "")))
                            .setPositiveButton("Continue", null)
                            .show();
                    renderContent();
                }).show();
    }

    private void renderWritingPractice(LinearLayout card, JSONObject chunk) {
        AppUi.addWrap(card, AppUi.eyebrow(activity, "LANGUAGE · SHORT WRITING PRACTICE"), 7, activity);
        EditText response = input("Write a short paragraph or answer in " + selectedMedium(), true);
        response.setMinLines(3);
        response.setMaxLines(6);
        AppUi.addWrap(card, response, 6, activity);
        Button check = AppUi.button(activity, "Check spelling and matra formatting", false);
        AppUi.addWrap(card, check, 0, activity);
        check.setOnClickListener(view -> {
            AcademicProofreader.Result result = AcademicProofreader.inspect(
                    response.getText().toString(), selectedMedium(), "");
            new AlertDialog.Builder(activity)
                    .setTitle("Local writing check")
                    .setMessage(AcademicProofreader.reviewSummary(result)
                            + "\n\nThis check does not grade meaning or replace a teacher's language review.")
                    .setPositiveButton("Close", null)
                    .show();
        });
    }

    private void renderMathSteps() {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "MATHS MICRO-LESSON"), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, MathMicroLessonEngine.lessonTitle(),
                16, AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(card, AppUi.text(activity, MathMicroLessonEngine.instruction(),
                10, AppUi.MUTED, false), 8, activity);
        if (mathComplete) {
            AppUi.addWrap(card, AppUi.text(activity,
                    "Completed: 3x + 5 = 20, therefore x = 5. The final substitution check matches 20.",
                    12, AppUi.GREEN, true), 5, activity);
            Button again = AppUi.button(activity, "Practise again", true);
            again.setOnClickListener(view -> {
                mathStep = 0;
                mathComplete = false;
                try {
                    state.put("academicMathStep", 0);
                    state.put("academicMathEquationCompleted", false);
                } catch (JSONException ignored) { }
                LearningStore.save(activity, state);
                renderContent();
            });
            AppUi.addWrap(card, again, 0, activity);
            AppUi.addWrap(content, card, 0, activity);
            return;
        }
        MathMicroLessonEngine.Step step = MathMicroLessonEngine.step(mathStep);
        AppUi.addWrap(card, AppUi.text(activity,
                "STEP " + (mathStep + 1) + " OF " + MathMicroLessonEngine.stepCount(),
                10, AppUi.CYAN, true), 7, activity);
        AppUi.addWrap(card, AppUi.text(activity, step.prompt, 15, AppUi.TEXT, true), 8, activity);
        mathAnswer = input("Enter only the missing number", false);
        mathAnswer.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_SIGNED
                | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        AppUi.addWrap(card, mathAnswer, 7, activity);
        Button check = AppUi.button(activity, "Check this step", true);
        Button hint = AppUi.button(activity, "Need a hint", false);
        AppUi.addWrap(card, check, 6, activity);
        AppUi.addWrap(card, hint, 6, activity);
        mathFeedback = AppUi.text(activity, "", 11, AppUi.MUTED, false);
        AppUi.addWrap(card, mathFeedback, 4, activity);
        hint.setOnClickListener(view -> {
            mathFeedback.setText(step.hint);
            mathFeedback.setTextColor(AppUi.AMBER);
        });
        check.setOnClickListener(view -> {
            String answer = mathAnswer.getText().toString().trim();
            if (!MathMicroLessonEngine.isCorrect(mathStep, answer)) {
                mathFeedback.setText("Not yet. " + step.hint);
                mathFeedback.setTextColor(AppUi.AMBER);
                return;
            }
            mathFeedback.setText("Correct. " + step.explanation);
            mathFeedback.setTextColor(AppUi.GREEN);
            check.setEnabled(false);
            hint.setEnabled(false);
            if (mathStep + 1 == MathMicroLessonEngine.stepCount()) {
                mathComplete = true;
                try {
                    state.put("academicMathStep", MathMicroLessonEngine.stepCount());
                    state.put("academicMathEquationCompleted", true);
                } catch (JSONException ignored) { }
                LearningStore.save(activity, state);
                listener.onStudyCompleted("Maths micro-lesson · Linear equation",
                        "Mathematics", 20, 120L);
                Button finish = AppUi.button(activity, "Finish lesson", true);
                AppUi.addWrap(card, finish, 8, activity);
                finish.setOnClickListener(done -> renderContent());
            } else {
                Button next = AppUi.button(activity, "Continue to next step", true);
                AppUi.addWrap(card, next, 8, activity);
                next.setOnClickListener(done -> {
                    mathStep++;
                    try { state.put("academicMathStep", mathStep); }
                    catch (JSONException ignored) { }
                    LearningStore.save(activity, state);
                    renderContent();
                });
            }
        });
        AppUi.addWrap(content, card, 0, activity);
    }

    private void renderFlashcards() {
        List<JSONObject> saved = AcademicFlashcardEngine.matching(state, selectedBoardId(),
                selectedYear(), selectedClass(), selectedMedium(), selectedSubject());
        List<JSONObject> due = AcademicFlashcardEngine.due(state, selectedBoardId(),
                selectedYear(), selectedClass(), selectedMedium(), selectedSubject(),
                System.currentTimeMillis());

        LinearLayout summary = AppUi.card(activity);
        AppUi.addWrap(summary, AppUi.eyebrow(activity, "SPACED-REPETITION REVIEW"), 4, activity);
        AppUi.addWrap(summary, AppUi.text(activity, "Chapter flashcards", 16,
                AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(summary, AppUi.text(activity,
                saved.size() + " saved cards · " + due.size() + " due now",
                10, AppUi.MUTED, true), 7, activity);
        AppUi.addWrap(summary, AppUi.text(activity,
                "Cards are tagged to this exact board, academic year, class, medium and subject. Approved lesson content is not automatically converted into cards; add the facts you have verified.",
                10, AppUi.MUTED, false), 8, activity);
        Button add = AppUi.button(activity, "＋ Add flashcard", true);
        AppUi.addWrap(summary, add, 0, activity);
        add.setOnClickListener(view -> showAddFlashcardDialog());
        AppUi.addWrap(content, summary, 8, activity);

        if (!due.isEmpty()) {
            JSONObject card = due.get(0);
            activeFlashcardId = card.optString("id", "");
            LinearLayout review = AppUi.hero(activity);
            AppUi.addWrap(review, AppUi.eyebrow(activity,
                    "DUE CARD · " + (due.size()) + " IN THIS FILTER"), 4, activity);
            AppUi.addWrap(review, AppUi.text(activity, card.optString("front", ""),
                    17, AppUi.TEXT, true), 12, activity);
            if (!flashcardRevealed) {
                Button reveal = AppUi.button(activity, "Reveal answer", true);
                AppUi.addWrap(review, reveal, 0, activity);
                reveal.setOnClickListener(view -> {
                    flashcardRevealed = true;
                    renderContent();
                });
            } else {
                AppUi.addWrap(review, AppUi.text(activity, card.optString("back", ""),
                        15, AppUi.CYAN, true), 10, activity);
                LinearLayout actions = AppUi.row(activity);
                Button known = AppUi.button(activity, "✓ I remembered", true);
                Button missed = AppUi.button(activity, "Need practice", false);
                actions.addView(known, new LayoutParams(0, AppUi.dp(activity, 45), 1));
                LayoutParams missedParams = new LayoutParams(0, AppUi.dp(activity, 45), 1);
                missedParams.leftMargin = AppUi.dp(activity, 7);
                actions.addView(missed, missedParams);
                AppUi.addWrap(review, actions, 0, activity);
                known.setOnClickListener(view -> rateFlashcard(card, true));
                missed.setOnClickListener(view -> rateFlashcard(card, false));
            }
            AppUi.addWrap(content, review, 0, activity);
        } else {
            LinearLayout empty = AppUi.card(activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    saved.isEmpty() ? "No flashcards for this selection" : "No cards due right now",
                    14, AppUi.TEXT, true), 4, activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    saved.isEmpty()
                            ? "Create a card from a verified definition, date, formula or vocabulary item."
                            : "Your saved cards are scheduled for a later review. You can still add another verified fact.",
                    10, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, empty, 0, activity);
        }

        if (!saved.isEmpty()) {
            LinearLayout list = AppUi.card(activity);
            AppUi.addWrap(list, AppUi.text(activity, "Saved cards", 13, AppUi.TEXT, true), 4, activity);
            int shown = 0;
            for (int index = saved.size() - 1; index >= 0; index--) {
                JSONObject item = saved.get(index);
                AppUi.addWrap(list, AppUi.text(activity, item.optString("front", ""),
                        11, AppUi.TEXT, true), 5, activity);
                AppUi.addWrap(list, AppUi.text(activity,
                        "Known " + item.optInt("knownCount", 0) + " · Missed "
                                + item.optInt("missCount", 0),
                        9, AppUi.MUTED, false), 0, activity);
                shown++;
                if (shown >= 12) break;
            }
            AppUi.addWrap(content, list, 8, activity);
        }
    }

    private void rateFlashcard(JSONObject card, boolean known) {
        AcademicFlashcardEngine.review(card, known, System.currentTimeMillis());
        LearningStore.save(activity, state);
        flashcardRevealed = false;
        activeFlashcardId = "";
        Toast.makeText(activity, known
                ? "Remembered · next review scheduled"
                : "Saved for another practice round in 10 minutes",
                Toast.LENGTH_SHORT).show();
        renderContent();
    }

    private void showAddFlashcardDialog() {
        EditText front = input("Question, term, date or formula", false);
        EditText back = input("Answer or short explanation", true);
        back.setMinLines(3);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "Make one focused question from a fact you have checked against the selected book or teacher-reviewed lesson.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, front, 6, activity);
        AppUi.addWrap(form, back, 6, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Add study flashcard")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save card", (dialog, which) -> {
                    JSONObject card = AcademicFlashcardEngine.add(state,
                            selectedBoardId(), selectedBoard(), selectedYear(),
                            selectedClass(), selectedMedium(), selectedSubject(),
                            front.getText().toString(), back.getText().toString());
                    if (card == null) {
                        Toast.makeText(activity,
                                "Enter both sides. Maximum 500 cards per device.",
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    LearningStore.save(activity, state);
                    flashcardRevealed = false;
                    Toast.makeText(activity, "Flashcard saved", Toast.LENGTH_SHORT).show();
                    renderContent();
                }).show();
    }

    private void renderQualityQueue() {
        LinearLayout intro = AppUi.card(activity);
        AppUi.addWrap(intro, AppUi.eyebrow(activity, "THREE-LAYER QUALITY GATE"), 4, activity);
        AppUi.addWrap(intro, AppUi.text(activity, "Proofread before a learner sees it", 15,
                AppUi.TEXT, true), 5, activity);
        AppUi.addWrap(intro, AppUi.text(activity,
                "Layer 1: normalise Unicode, spacing, punctuation and likely canonical-term mismatches. Layer 2: prepare a language-specific second-pass proofread contract for a secure server AI when connected. Layer 3: a named teacher/editor checks exact spellings, matras, terminology, meaning, formulas, rights and source edition. Only approved passages enter RAG.",
                10, AppUi.MUTED, false), 0, activity);
        AppUi.addWrap(content, intro, 8, activity);

        JSONArray documents = AcademicContentStore.documents(state);
        int pending = 0;
        for (int docIndex = documents.length() - 1; docIndex >= 0; docIndex--) {
            JSONObject document = documents.optJSONObject(docIndex);
            if (document == null || !AcademicContentStore.matches(document, selectedBoardId(),
                    selectedYear(), selectedClass(), selectedMedium(), selectedSubject())) continue;
            JSONArray chunks = AcademicContentStore.chunks(document);
            for (int chunkIndex = 0; chunkIndex < chunks.length(); chunkIndex++) {
                JSONObject chunk = chunks.optJSONObject(chunkIndex);
                if (chunk == null || chunk.optBoolean("humanVerified", false)) continue;
                pending++;
                renderReviewCard(document, chunk);
            }
            if (chunks.length() == 0 && "pending_verification".equals(document.optString("sourceStatus", ""))) {
                pending++;
                LinearLayout pdf = AppUi.card(activity);
                AppUi.addWrap(pdf, AppUi.text(activity,
                        document.optString("title", "PDF reference") + " · PDF registered",
                        12, AppUi.TEXT, true), 4, activity);
                AppUi.addWrap(pdf, AppUi.text(activity,
                        "This PDF is a reference only. Selectable text can be extracted locally only after ownership or written indexing permission is confirmed. Image-only scanned PDFs still require OCR, which is not included.",
                        10, AppUi.MUTED, false), 0, activity);
                AppUi.addWrap(content, pdf, 8, activity);
            }
        }
        if (pending == 0) {
            LinearLayout empty = AppUi.card(activity);
            AppUi.addWrap(empty, AppUi.text(activity, "No items waiting for review", 13,
                    AppUi.TEXT, true), 4, activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    "New teacher-authored lesson text appears here after it is saved. Run automated checks, then complete the human review.",
                    10, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, empty, 0, activity);
        }
    }

    private void renderReviewCard(JSONObject document, JSONObject chunk) {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity,
                chunk.optString("qualityStatus", "pending").replace('_', ' ').toUpperCase(Locale.ROOT)),
                4, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                document.optString("title", "Lesson") + " · " + chunk.optString("topic", ""),
                13, AppUi.TEXT, true), 5, activity);
        String text = chunk.optString("proofreadText", "");
        if (text.isEmpty()) text = chunk.optString("text", "");
        AppUi.addWrap(card, AppUi.text(activity, text, 10, AppUi.MUTED, false), 7, activity);

        Button aiContract = AppUi.button(activity, "Show second-pass AI proofread contract", false);
        AppUi.addWrap(card, aiContract, 6, activity);
        aiContract.setOnClickListener(view -> {
            String contract = AcademicProofreader.buildAiProofreadingPrompt(
                    chunk.optString("text", ""), selectedMedium(),
                    chunk.optString("canonicalTerms", ""));
            TextView prompt = AppUi.text(activity, contract, 10, AppUi.TEXT, false);
            prompt.setTypeface(Typeface.MONOSPACE);
            prompt.setTextIsSelectable(true);
            ScrollView scroll = new ScrollView(activity);
            scroll.addView(prompt, new ScrollView.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            new AlertDialog.Builder(activity)
                    .setTitle("AI proofreader · server contract")
                    .setView(scroll)
                    .setPositiveButton("Close", null)
                    .show();
        });

        Button proofread = AppUi.button(activity, "Run automatic proofread checks", true);
        AppUi.addWrap(card, proofread, 6, activity);
        proofread.setOnClickListener(view -> {
            AcademicProofreader.Result result = AcademicContentStore.runProofread(
                    state, document.optString("id", ""), chunk.optString("id", ""));
            LearningStore.save(activity, state);
            if (result == null) {
                Toast.makeText(activity, "Could not inspect this content", Toast.LENGTH_SHORT).show();
                return;
            }
            new AlertDialog.Builder(activity)
                    .setTitle("Automatic proofread result")
                    .setMessage(AcademicProofreader.reviewSummary(result))
                    .setPositiveButton("Continue review", (dialog, which) -> renderContent())
                    .show();
        });

        Button approve = AppUi.button(activity, "Teacher / editor review", false);
        AppUi.addWrap(card, approve, 0, activity);
        approve.setOnClickListener(view -> showApprovalDialog(document, chunk));
        AppUi.addWrap(content, card, 8, activity);
    }

    private void showApprovalDialog(JSONObject document, JSONObject chunk) {
        EditText reviewer = input("Teacher / editor full name", false);
        CheckBox spelling = new CheckBox(activity);
        spelling.setText("I checked exact spelling, Hindi matras, punctuation and subject terminology.");
        spelling.setTextColor(AppUi.TEXT);
        spelling.setTextSize(11);
        CheckBox source = new CheckBox(activity);
        source.setText("I checked the official source, academic year, edition and rights to use this text.");
        source.setTextColor(AppUi.TEXT);
        source.setTextSize(11);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "Approval is recorded locally with the reviewer's name and timestamp. Only then can this passage be used for grounded retrieval.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, reviewer, 6, activity);
        AppUi.addWrap(form, spelling, 4, activity);
        AppUi.addWrap(form, source, 4, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Approve verified lesson")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Approve", (dialog, which) -> {
                    boolean approved = AcademicContentStore.approveChunk(state,
                            document.optString("id", ""), chunk.optString("id", ""),
                            reviewer.getText().toString(), spelling.isChecked(), source.isChecked());
                    if (!approved) {
                        Toast.makeText(activity,
                                "Run and pass automatic checks, enter a reviewer and confirm both review steps first.",
                                Toast.LENGTH_LONG).show();
                        return;
                    }
                    LearningStore.save(activity, state);
                    Toast.makeText(activity, "Verified lesson · now eligible for RAG",
                            Toast.LENGTH_LONG).show();
                    renderContent();
                }).show();
    }
}
