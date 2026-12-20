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
            "OVERVIEW", "BOOKS", "RAG TUTOR", "MATH STEPS", "FLASHCARDS", "QUALITY"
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
        boardPicker = spinner(AcademicSourceCatalog.boardNames());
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
        setSelection(boardPicker, boardName(AcademicSourceCatalog.boardId(board)));
        setSelection(yearPicker, state.optString("academicYear",
                AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR));
        setSelection(classPicker, state.optString("schoolClass", "Class 7"));
        setSelection(mediumPicker, state.optString("academicMedium",
                AcademicSourceCatalog.recommendedMedium(AcademicSourceCatalog.boardId(board))));
        setSelection(subjectPicker, state.optString("academicSubject", "Mathematics"));

        setSelectionListener(boardPicker, () -> {
            String selectedBoard = selectedBoard();
            setSelection(mediumPicker, state.optString("academicMedium",
                    AcademicSourceCatalog.recommendedMedium(AcademicSourceCatalog.boardId(selectedBoard))));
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
    private String selectedBoardId() { return AcademicSourceCatalog.boardId(selectedBoard()); }

    private String boardName(String boardId) {
        for (int index = 0; index < AcademicSourceCatalog.boardCount(); index++) {
            AcademicSourceCatalog.Board board = AcademicSourceCatalog.boardAt(index);
            if (board.id.equals(boardId)) return board.name;
        }
        return "Other State Board";
    }

    private void buildTabs() {
        tabFirst = AppUi.row(activity);
        addTab(tabFirst, "OVERVIEW", "Overview");
        addTab(tabFirst, "BOOKS", "Books");
        addTab(tabFirst, "RAG TUTOR", "RAG Tutor");
        AppUi.addWrap(this, tabFirst, 8, activity);

        tabSecond = AppUi.row(activity);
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
        addTab(tabSecond, "MATH STEPS", "Math steps");
        addTab(tabSecond, "FLASHCARDS", "Flashcards");
        addTab(tabSecond, "QUALITY", "Quality review");
    }

    private void renderContent() {
        content.removeAllViews();
        if ("BOOKS".equals(activeTab)) renderBooks();
        else if ("RAG TUTOR".equals(activeTab)) renderRagTutor();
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
        AppUi.addWrap(content, card, 8, activity);
    }

    private void renderOfficialSources() {
        AppUi.addWrap(content, AppUi.eyebrow(activity, "OFFICIAL BOARD SOURCES"), 5, activity);
        AcademicSourceCatalog.OfficialSource[] sources =
                AcademicSourceCatalog.sourcesForBoard(selectedBoardId());
        if (sources.length == 0) {
            AppUi.addWrap(content, AppUi.text(activity,
                    "No official source link is registered for this board yet. Choose Other State Board or add the authority's verified portal URL through a future source update.",
                    11, AppUi.MUTED, false), 0, activity);
            return;
        }
        for (AcademicSourceCatalog.OfficialSource source : sources) {
            LinearLayout card = AppUi.card(activity);
            AppUi.addWrap(card, AppUi.text(activity, source.title, 13, AppUi.TEXT, true), 4, activity);
            AppUi.addWrap(card, AppUi.text(activity, source.description, 10, AppUi.MUTED, false), 6, activity);
            AppUi.addWrap(card, AppUi.text(activity,
                    source.coverage + " · " + source.editionLabel,
                    9, AppUi.CYAN, true), 7, activity);
            Button open = AppUi.button(activity, "Open official source", false);
            open.setOnClickListener(view -> listener.onOpenOfficialSource(source.url));
            AppUi.addWrap(card, open, 0, activity);
            AppUi.addWrap(content, card, 8, activity);
        }
    }

    private void renderBooks() {
        LinearLayout intro = AppUi.card(activity);
        AppUi.addWrap(intro, AppUi.text(activity, "Versioned books and lesson library", 15,
                AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(intro, AppUi.text(activity,
                "Register an official PDF reference or create an original teacher-authored lesson. A PDF reference alone is not a searchable RAG source; its text must be lawfully extracted, checked and approved.",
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
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "The PDF will stay as a reference to the selected document on this device. It will not be copied to a server or published by Conceptify.",
                10, AppUi.MUTED, false), 7, activity);
        AppUi.addWrap(form, title, 7, activity);
        AppUi.addWrap(form, edition, 7, activity);
        AppUi.addWrap(form, chapter, 7, activity);
        AppUi.addWrap(form, sourceUrl, 7, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Register official PDF reference")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Choose PDF", (dialog, which) -> {
                    if (title.getText().toString().trim().isEmpty()) {
                        Toast.makeText(activity, "Enter the document title first", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    JSONObject metadata = AcademicContentStore.metadata(selectedBoard(),
                            selectedYear(), selectedClass(), selectedMedium(),
                            selectedSubject(), edition.getText().toString());
                    try {
                        metadata.put("bookTitle", title.getText().toString().trim());
                        metadata.put("chapter", chapter.getText().toString().trim());
                        metadata.put("sourceUrl", sourceUrl.getText().toString().trim());
                        metadata.put("sourceId", selectedBoardId());
                        metadata.put("sourceStatus", "pending_verification");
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
        EditText body = input("Original or authorised lesson text", true);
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
        AppUi.addWrap(form, body, 6, activity);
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
                    JSONObject metadata = AcademicContentStore.metadata(selectedBoard(),
                            selectedYear(), selectedClass(), selectedMedium(),
                            selectedSubject(), selectedYear());
                    JSONObject saved = AcademicContentStore.addTeacherLesson(state, metadata,
                            title.getText().toString(), chapter.getText().toString(),
                            topic.getText().toString(), body.getText().toString(),
                            author.getText().toString(), sourceTitle.getText().toString(),
                            sourceUrl.getText().toString(), permission.isChecked());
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
                "Layer 1: normalise Unicode, spacing and punctuation. Layer 2: flag script-specific issues. Layer 3: a named teacher/editor checks exact spellings, matras, terminology, meaning and source edition. Only approved passages enter RAG.",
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
                        "This document is only a device reference. Text extraction and indexing require a licensed parser/import process; no PDF content has been placed in RAG.",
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
                    chunk.optString("text", ""), selectedMedium(), "");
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
