package com.conceptify.learning;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.text.InputType;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

final class LanguageStudioScreen extends LinearLayout {
    interface Listener {
        void onBack();
        void onAnswer(boolean correct, String languageName, String prompt, String answer);
        void onSessionCompleted(String languageName, String unitTitle, int correctAnswers, long elapsedSeconds);
        void onScriptCompleted(String languageName);
    }

    private static final String[] TABS = {"PATH", "SCRIPT LAB", "MY WORDS", "ROLEPLAY", "ADAPTIVE COACH"};
    private static final String[] ROLEPLAY_SCENARIOS = {
            "Meeting someone", "Ordering at a café", "Asking for directions"
    };
    private static final String[] ROLEPLAY_PROMPTS = {
            "Introduce yourself, say hello, and ask the other person how they are.",
            "Order a drink or meal politely and ask how much it costs.",
            "Ask where a familiar place is and confirm the direction."
    };

    private final Activity activity;
    private final JSONObject state;
    private final Listener listener;
    private final LinearLayout content;
    private String selectedLanguageCode;
    private String activeTab = "PATH";
    private final ArrayList<Integer> practiceIndexes = new ArrayList<>();
    private int practicePosition;
    private String vocabularySearchQuery = "";
    private int correctInSession;
    private long practiceStartedAt;
    private String practiceUnitId;
    private String practiceUnitTitle;
    private boolean languageSpinnerInitialising = true;

    LanguageStudioScreen(Activity activity, JSONObject state, Listener listener) {
        super(activity);
        this.activity = activity;
        this.state = state;
        this.listener = listener;
        this.selectedLanguageCode = state.optString("activeLanguageCode", "zh");
        setOrientation(VERTICAL);
        setClipChildren(false);
        setClipToPadding(false);
        buildHeader();
        buildLanguagePicker();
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
        TextView heading = AppUi.text(activity, "Language Studio", 19, AppUi.TEXT, true);
        TextView subtitle = AppUi.text(activity, "39 learning paths · adaptive revision", 10, AppUi.MUTED, false);
        AppUi.addWrap(title, heading, 3, activity);
        AppUi.addWrap(title, subtitle, 0, activity);
        LayoutParams titleParams = new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        titleParams.leftMargin = AppUi.dp(activity, 10);
        row.addView(title, titleParams);
        AppUi.addWrap(this, row, 14, activity);
    }

    private void buildLanguagePicker() {
        AppUi.addWrap(this, AppUi.eyebrow(activity, "CHOOSE A COURSE"), 6, activity);
        Spinner picker = new Spinner(activity);
        ArrayAdapter<String> adapter = new ArrayAdapter<>(activity,
                android.R.layout.simple_spinner_item, LanguageCatalog.names());
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        picker.setAdapter(adapter);
        picker.setSelection(LanguageCatalog.indexOf(selectedLanguageCode));
        picker.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        picker.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 3),
                AppUi.dp(activity, 10), AppUi.dp(activity, 3));
        picker.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (languageSpinnerInitialising) {
                    languageSpinnerInitialising = false;
                    return;
                }
                selectedLanguageCode = LanguageCatalog.at(position).code;
                try { state.put("activeLanguageCode", selectedLanguageCode); }
                catch (JSONException ignored) { }
                LearningStore.save(activity, state);
                renderContent();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) { }
        });
        AppUi.addWrap(this, picker, 12, activity);
    }

    private void buildTabs() {
        LinearLayout first = AppUi.row(activity);
        addTabButton(first, "PATH", "Learning path");
        addTabButton(first, "SCRIPT LAB", "Writing system");
        addTabButton(first, "MY WORDS", "Vocabulary");
        AppUi.addWrap(this, first, 7, activity);
        LinearLayout second = AppUi.row(activity);
        addTabButton(second, "ROLEPLAY", "Roleplay");
        addTabButton(second, "ADAPTIVE COACH", "Adaptive coach");
        AppUi.addWrap(this, second, 12, activity);
    }

    private void addTabButton(LinearLayout row, String key, String label) {
        Button button = AppUi.button(activity, label, activeTab.equals(key));
        button.setTextSize(10);
        LayoutParams params = new LayoutParams(0, AppUi.dp(activity, 43), 1);
        params.setMargins(AppUi.dp(activity, 2), 0, AppUi.dp(activity, 2), 0);
        row.addView(button, params);
        button.setOnClickListener(view -> {
            activeTab = key;
            buildTabsRefresh();
            renderContent();
        });
    }

    private void buildTabsRefresh() {
        // Keep the current tab controls in sync without rebuilding the language picker.
        int firstIndex = 3;
        LinearLayout first = (LinearLayout) getChildAt(firstIndex);
        LinearLayout second = (LinearLayout) getChildAt(firstIndex + 1);
        first.removeAllViews();
        second.removeAllViews();
        addTabButton(first, "PATH", "Learning path");
        addTabButton(first, "SCRIPT LAB", "Writing system");
        addTabButton(first, "MY WORDS", "Vocabulary");
        addTabButton(second, "ROLEPLAY", "Roleplay");
        addTabButton(second, "ADAPTIVE COACH", "Adaptive coach");
    }

    private void renderContent() {
        content.removeAllViews();
        LanguageCatalog.Language language = LanguageCatalog.byCode(selectedLanguageCode);
        addLanguageSummary(language);
        if ("SCRIPT LAB".equals(activeTab)) renderScriptLab(language);
        else if ("MY WORDS".equals(activeTab)) renderVocabulary(language);
        else if ("ROLEPLAY".equals(activeTab)) renderRoleplay(language);
        else if ("ADAPTIVE COACH".equals(activeTab)) renderCoach(language);
        else renderLearningPath(language);
    }

    private void addLanguageSummary(LanguageCatalog.Language language) {
        int score = LanguageLearningEngine.score160(state, language.code);
        int words = LanguageLearningEngine.count(state, language.code, null);
        int due = LanguageLearningEngine.dueCount(state, language.code, null, System.currentTimeMillis());
        LinearLayout card = AppUi.hero(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, language.kind.toUpperCase(java.util.Locale.ROOT)), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, language.name, 21, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, language.script, 12, AppUi.MUTED, false), 9, activity);
        LinearLayout stats = AppUi.row(activity);
        addMiniStat(stats, String.valueOf(score) + "/160", "PATH SCORE");
        addMiniStat(stats, String.valueOf(words), "MY WORDS");
        addMiniStat(stats, String.valueOf(due), "DUE NOW");
        AppUi.addWrap(card, stats, 0, activity);
        AppUi.addWrap(content, card, 12, activity);
    }

    private void addMiniStat(LinearLayout parent, String value, String label) {
        LinearLayout item = AppUi.column(activity);
        AppUi.addWrap(item, AppUi.text(activity, value, 15, AppUi.CYAN, true), 2, activity);
        AppUi.addWrap(item, AppUi.text(activity, label, 8, AppUi.MUTED, true), 0, activity);
        parent.addView(item, new LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
    }

    private void renderLearningPath(LanguageCatalog.Language language) {
        AppUi.addWrap(content, AppUi.text(activity,
                "A structured path from beginner to upper-intermediate practice.",
                13, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(content, AppUi.text(activity,
                "Each section contains themed units. Add verified words from a trusted textbook, teacher or course, then use the built-in spaced-repetition lessons.",
                11, AppUi.MUTED, false), 10, activity);

        for (int section = 0; section < LanguageCatalog.SECTION_TITLES.length; section++) {
            LinearLayout sectionCard = AppUi.card(activity);
            AppUi.addWrap(sectionCard, AppUi.eyebrow(activity, LanguageCatalog.SECTION_TITLES[section]), 5, activity);
            String[] units = LanguageCatalog.unitTitles(section);
            for (int unit = 0; unit < units.length; unit++) {
                final int sectionIndex = section;
                final int unitIndex = unit;
                String unitId = LanguageCatalog.unitId(language.code, section, unit);
                int count = LanguageLearningEngine.count(state, language.code, unitId);
                int due = LanguageLearningEngine.dueCount(state, language.code, unitId,
                        System.currentTimeMillis());
                LinearLayout unitCard = AppUi.column(activity);
                unitCard.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 10),
                        AppUi.dp(activity, 10), AppUi.dp(activity, 10));
                unitCard.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 13));
                AppUi.addWrap(unitCard, AppUi.text(activity, (unit + 1) + ". " + units[unit],
                        13, AppUi.TEXT, true), 3, activity);
                AppUi.addWrap(unitCard, AppUi.text(activity,
                        LanguageCatalog.unitDescription(sectionIndex, unitIndex),
                        10, AppUi.MUTED, false), 7, activity);
                AppUi.addWrap(unitCard, AppUi.text(activity,
                        count + " saved word cards · " + due + " due for review",
                        9, due > 0 ? AppUi.AMBER : AppUi.MUTED, true), 8, activity);
                LinearLayout actions = AppUi.row(activity);
                Button add = AppUi.button(activity, "Add words", false);
                Button practice = AppUi.button(activity, "Practice", true);
                actions.addView(add, new LayoutParams(0, AppUi.dp(activity, 42), 1));
                LayoutParams practiceParams = new LayoutParams(0, AppUi.dp(activity, 42), 1);
                practiceParams.leftMargin = AppUi.dp(activity, 7);
                actions.addView(practice, practiceParams);
                add.setOnClickListener(view -> showAddCardDialog(language, unitId, units[unitIndex]));
                practice.setOnClickListener(view -> startPractice(language, unitId, units[unitIndex]));
                AppUi.addWrap(unitCard, actions, 0, activity);
                AppUi.addWrap(sectionCard, unitCard, 8, activity);
            }
            AppUi.addWrap(content, sectionCard, 10, activity);
        }

        LinearLayout model = AppUi.card(activity);
        AppUi.addWrap(model, AppUi.text(activity, "Course and content coverage", 13, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(model, AppUi.text(activity,
                "The A1–B2 section map is a curriculum framework, not a claim that every language already has a complete, expert-verified CEFR syllabus. Your saved vocabulary and review history are real; full stories, graded audio and validated translations require dedicated language content packs.",
                11, AppUi.MUTED, false), 0, activity);
        AppUi.addWrap(content, model, 0, activity);
    }

    private void renderScriptLab(LanguageCatalog.Language language) {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "WRITING SYSTEM"), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, language.script, 16, AppUi.TEXT, true), 6, activity);
        AppUi.addWrap(card, AppUi.text(activity, "Character sample set", 11, AppUi.MUTED, true), 6, activity);
        TextView samples = AppUi.text(activity, language.sampleCharacters, 22, AppUi.TEXT, true);
        samples.setLineSpacing(AppUi.dp(activity, 8), 1.0f);
        samples.setGravity(Gravity.CENTER);
        samples.setPadding(AppUi.dp(activity, 5), AppUi.dp(activity, 14),
                AppUi.dp(activity, 5), AppUi.dp(activity, 14));
        samples.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 14));
        AppUi.addWrap(card, samples, 8, activity);

        if (!language.dedicatedScriptTrainer) {
            AppUi.addWrap(card, AppUi.text(activity,
                    "This course uses the Latin alphabet. A separate alphabet course is not required; accents and letter combinations are learned inside words.",
                    11, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, card, 0, activity);
            return;
        }

        AppUi.addWrap(card, AppUi.text(activity,
                "Visual recognition practice · this sample is not the complete character inventory and does not grade pronunciation or handwriting stroke order.",
                10, AppUi.MUTED, false), 9, activity);
        EditText typed = input("Type one character shown above", InputType.TYPE_CLASS_TEXT);
        AppUi.addWrap(card, typed, 8, activity);
        Button check = AppUi.button(activity, "Check character", true);
        AppUi.addWrap(card, check, 0, activity);
        check.setOnClickListener(view -> {
            String candidate = typed.getText().toString().trim();
            String searchable = language.sampleCharacters.replace(" ", "").replace("\n", "");
            if (candidate.codePointCount(0, candidate.length()) != 1 || !searchable.contains(candidate)) {
                typed.setError("Enter one character from the sample set");
                return;
            }
            JSONObject completed = state.optJSONObject("scriptPractice");
            if (completed == null) completed = new JSONObject();
            boolean alreadyDone = completed.optBoolean(language.code, false);
            try {
                completed.put(language.code, true);
                state.put("scriptPractice", completed);
            } catch (JSONException ignored) { }
            LearningStore.save(activity, state);
            if (!alreadyDone) listener.onScriptCompleted(language.name);
            Toast.makeText(activity, alreadyDone ? "Character recognised" : "Script practice recorded",
                    Toast.LENGTH_SHORT).show();
        });
        AppUi.addWrap(content, card, 0, activity);
    }

    private void renderVocabulary(LanguageCatalog.Language language) {
        LinearLayout actions = AppUi.row(activity);
        Button add = AppUi.button(activity, "＋ Add a word", true);
        Button practice = AppUi.button(activity, "Review due", false);
        actions.addView(add, new LayoutParams(0, AppUi.dp(activity, 46), 1));
        LayoutParams reviewParams = new LayoutParams(0, AppUi.dp(activity, 46), 1);
        reviewParams.leftMargin = AppUi.dp(activity, 7);
        actions.addView(practice, reviewParams);
        add.setOnClickListener(view -> showAddCardDialog(language, null, "Personal vocabulary"));
        practice.setOnClickListener(view -> startPractice(language, null, "Vocabulary review"));
        AppUi.addWrap(content, actions, 10, activity);

        LinearLayout searchRow = AppUi.row(activity);
        EditText search = input("Search characters, reading or meaning", InputType.TYPE_CLASS_TEXT);
        search.setText(vocabularySearchQuery);
        Button find = AppUi.button(activity, "Search", true);
        searchRow.addView(search, new LayoutParams(0, AppUi.dp(activity, 48), 1));
        LayoutParams findParams = new LayoutParams(AppUi.dp(activity, 92),
                AppUi.dp(activity, 48));
        findParams.leftMargin = AppUi.dp(activity, 7);
        searchRow.addView(find, findParams);
        AppUi.addWrap(content, searchRow, 8, activity);
        find.setOnClickListener(view -> {
            String query = search.getText().toString().trim();
            if (query.length() > 128) {
                Toast.makeText(activity, "Search text is limited to 128 characters.",
                        Toast.LENGTH_SHORT).show();
                return;
            }
            vocabularySearchQuery = query;
            renderContent();
        });
        AppUi.addWrap(content, AppUi.text(activity,
                "Native search matches the target word, reading and meaning. Japanese kana/kanji and Chinese Hanzi are searched as Unicode text.",
                10, AppUi.MUTED, false), 5, activity);

        List<JSONObject> results = LanguageLearningEngine.searchCards(
                state, language.code, vocabularySearchQuery, 60);
        if (!results.isEmpty()) {
            AppUi.addWrap(content, AppUi.eyebrow(activity,
                    results.size() + " MATCHING WORD CARD(S)"), 4, activity);
        }
        for (JSONObject item : results) {
            LinearLayout card = AppUi.card(activity);
            AppUi.addWrap(card, AppUi.text(activity, item.optString("front", ""),
                    13, AppUi.TEXT, true), 4, activity);
            AppUi.addWrap(card, AppUi.text(activity, item.optString("back", ""),
                    14, AppUi.CYAN, true), 3, activity);
            String pronunciation = item.optString("pronunciation", "");
            if (!pronunciation.isEmpty()) AppUi.addWrap(card,
                    AppUi.text(activity, pronunciation, 10, AppUi.MUTED, false), 5, activity);
            AppUi.addWrap(card, AppUi.text(activity,
                    item.optString("unitTitle", "Vocabulary") + " · "
                            + (LanguageLearningEngine.isDue(item, System.currentTimeMillis())
                            ? "Due now" : "Scheduled"),
                    9, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, card, 8, activity);
        }
        if (results.isEmpty()) {
            LinearLayout empty = AppUi.card(activity);
            AppUi.addWrap(empty, AppUi.text(activity,
                    vocabularySearchQuery.isEmpty()
                            ? "Your vocabulary notebook is empty. Add words and phrases you have already learned; Conceptify will schedule reviews."
                            : "No matching word was found. Try the target character, its reading or a meaning keyword.",
                    12, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, empty, 0, activity);
        }
    }

    private void renderRoleplay(LanguageCatalog.Language language) {
        AppUi.addWrap(content, AppUi.text(activity, "Real-life conversation rehearsal", 16, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(content, AppUi.text(activity,
                "Write a response in the target language and save it as a flashcard. This offline build does not generate or grade a live AI conversation.",
                11, AppUi.MUTED, false), 10, activity);
        for (int index = 0; index < ROLEPLAY_SCENARIOS.length; index++) {
            final int scenario = index;
            LinearLayout card = AppUi.card(activity);
            AppUi.addWrap(card, AppUi.text(activity, ROLEPLAY_SCENARIOS[index],
                    15, AppUi.TEXT, true), 5, activity);
            AppUi.addWrap(card, AppUi.text(activity, ROLEPLAY_PROMPTS[index],
                    11, AppUi.MUTED, false), 8, activity);
            Button practise = AppUi.button(activity, "Write my response", false);
            practise.setOnClickListener(view -> showRoleplayResponse(language,
                    ROLEPLAY_SCENARIOS[scenario], ROLEPLAY_PROMPTS[scenario]));
            AppUi.addWrap(card, practise, 0, activity);
            AppUi.addWrap(content, card, 9, activity);
        }
    }

    private void showRoleplayResponse(LanguageCatalog.Language language, String scenario, String prompt) {
        EditText response = input("Your response in " + language.name, InputType.TYPE_CLASS_TEXT
                | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity, prompt, 12, AppUi.MUTED, false), 8, activity);
        AppUi.addWrap(form, response, 0, activity);
        new AlertDialog.Builder(activity)
                .setTitle(scenario)
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save to my words", (dialog, which) -> {
                    String answer = response.getText().toString().trim();
                    if (answer.isEmpty()) {
                        Toast.makeText(activity, "Write a response first", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    int index = LanguageLearningEngine.addCard(state, language.code, language.name,
                            "roleplay-" + language.code, scenario, prompt, answer, "");
                    if (index >= 0) {
                        LearningStore.save(activity, state);
                        Toast.makeText(activity, "Saved as a self-practice card", Toast.LENGTH_SHORT).show();
                        renderContent();
                    }
                }).show();
    }

    private void renderCoach(LanguageCatalog.Language language) {
        long now = System.currentTimeMillis();
        int due = LanguageLearningEngine.dueCount(state, language.code, null, now);
        int total = LanguageLearningEngine.count(state, language.code, null);
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "LOCAL ADAPTIVE COACH"), 4, activity);
        AppUi.addWrap(card, AppUi.text(activity, LanguageLearningEngine.recommendation(state, language.code, now),
                13, AppUi.TEXT, true), 8, activity);
        AppUi.addWrap(card, AppUi.text(activity,
                "Saved cards: " + total + " · Due now: " + due,
                10, AppUi.MUTED, false), 8, activity);
        Button review = AppUi.button(activity, "Start adaptive review", true);
        review.setOnClickListener(view -> startPractice(language, null, "Adaptive review"));
        AppUi.addWrap(card, review, 0, activity);
        AppUi.addWrap(content, card, 10, activity);

        JSONObject missed = state.optJSONObject("lastLanguageMiss");
        if (missed != null && language.code.equals(missed.optString("languageCode", ""))) {
            LinearLayout explanation = AppUi.card(activity);
            AppUi.addWrap(explanation, AppUi.eyebrow(activity, "EXPLAIN MY LAST MISS"), 4, activity);
            AppUi.addWrap(explanation, AppUi.text(activity,
                    "Prompt: " + missed.optString("front", ""), 12, AppUi.TEXT, true), 5, activity);
            AppUi.addWrap(explanation, AppUi.text(activity,
                    "Saved expression: " + missed.optString("back", ""), 12, AppUi.CYAN, true), 7, activity);
            AppUi.addWrap(explanation, AppUi.text(activity,
                    "The previous recall was marked incorrect, so the review scheduler reset the repetition streak and placed this card back in a short review interval. Compare the prompt with your saved expression, then try it again when it is due.",
                    11, AppUi.MUTED, false), 0, activity);
            AppUi.addWrap(content, explanation, 0, activity);
        }

        LinearLayout limitation = AppUi.card(activity);
        AppUi.addWrap(limitation, AppUi.text(activity, "AI capability status", 13, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(limitation, AppUi.text(activity,
                "This screen provides offline adaptive scheduling and rule-based feedback. Generative explanations, automatic translation checking, live speech/video and model-powered roleplay are not active because this repository build has no connected language-AI backend.",
                11, AppUi.MUTED, false), 0, activity);
        AppUi.addWrap(content, limitation, 0, activity);
    }

    private void showAddCardDialog(LanguageCatalog.Language language, String unitId, String unitTitle) {
        EditText meaning = input("Meaning or question (for example: hello)", InputType.TYPE_CLASS_TEXT
                | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        EditText expression = input("Target-language word or phrase", InputType.TYPE_CLASS_TEXT);
        EditText pronunciation = input("Pronunciation guide (optional)", InputType.TYPE_CLASS_TEXT);
        LinearLayout form = AppUi.column(activity);
        AppUi.addWrap(form, AppUi.text(activity,
                "Add a translation you have checked. Conceptify will not invent an answer for this card.",
                11, AppUi.MUTED, false), 8, activity);
        AppUi.addWrap(form, meaning, 8, activity);
        AppUi.addWrap(form, expression, 8, activity);
        AppUi.addWrap(form, pronunciation, 0, activity);
        new AlertDialog.Builder(activity)
                .setTitle("Add " + language.name + " vocabulary")
                .setView(form)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Save word", (dialog, which) -> {
                    int saved = LanguageLearningEngine.addCard(state, language.code, language.name,
                            unitId == null ? "personal-" + language.code : unitId,
                            unitTitle == null ? "Personal vocabulary" : unitTitle,
                            meaning.getText().toString(), expression.getText().toString(),
                            pronunciation.getText().toString());
                    if (saved < 0) {
                        Toast.makeText(activity, "Enter both the meaning and target phrase", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    LearningStore.save(activity, state);
                    Toast.makeText(activity, "Vocabulary card saved", Toast.LENGTH_SHORT).show();
                    renderContent();
                }).show();
    }

    private EditText input(String hint, int inputType) {
        EditText field = new EditText(activity);
        field.setSingleLine(true);
        field.setTextSize(13);
        field.setTextColor(AppUi.TEXT);
        field.setHintTextColor(AppUi.MUTED);
        field.setHint(hint);
        field.setInputType(inputType);
        field.setPadding(AppUi.dp(activity, 12), AppUi.dp(activity, 10),
                AppUi.dp(activity, 12), AppUi.dp(activity, 10));
        field.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        return field;
    }

    private void startPractice(LanguageCatalog.Language language, String unitId, String unitTitle) {
        practiceIndexes.clear();
        JSONArray list = LanguageLearningEngine.cards(state);
        long now = System.currentTimeMillis();
        for (int index = 0; index < list.length(); index++) {
            JSONObject card = list.optJSONObject(index);
            if (LanguageLearningEngine.matches(card, language.code, unitId)
                    && LanguageLearningEngine.isDue(card, now)) practiceIndexes.add(index);
        }
        if (practiceIndexes.isEmpty()) {
            for (int index = 0; index < list.length(); index++) {
                JSONObject card = list.optJSONObject(index);
                if (LanguageLearningEngine.matches(card, language.code, unitId)) practiceIndexes.add(index);
            }
        }
        if (practiceIndexes.isEmpty()) {
            Toast.makeText(activity, "Add checked vocabulary for this unit first", Toast.LENGTH_LONG).show();
            showAddCardDialog(language, unitId, unitTitle);
            return;
        }
        practiceUnitId = unitId;
        practiceUnitTitle = unitTitle == null ? "Vocabulary review" : unitTitle;
        practicePosition = 0;
        correctInSession = 0;
        practiceStartedAt = System.currentTimeMillis();
        showPracticeCard(language);
    }

    private void showPracticeCard(LanguageCatalog.Language language) {
        if (practicePosition >= practiceIndexes.size()) {
            finishPractice(language);
            return;
        }
        int cardIndex = practiceIndexes.get(practicePosition);
        JSONArray list = LanguageLearningEngine.cards(state);
        JSONObject card = list.optJSONObject(cardIndex);
        if (card == null) {
            practicePosition++;
            showPracticeCard(language);
            return;
        }

        LinearLayout panel = AppUi.column(activity);
        panel.setPadding(AppUi.dp(activity, 8), AppUi.dp(activity, 8),
                AppUi.dp(activity, 8), AppUi.dp(activity, 8));
        AppUi.addWrap(panel, AppUi.eyebrow(activity,
                "CARD " + (practicePosition + 1) + " OF " + practiceIndexes.size()), 7, activity);
        AppUi.addWrap(panel, AppUi.text(activity, card.optString("front", ""),
                19, AppUi.TEXT, true), 8, activity);
        TextView answer = AppUi.text(activity, card.optString("back", ""),
                16, AppUi.CYAN, true);
        answer.setGravity(Gravity.CENTER);
        answer.setPadding(AppUi.dp(activity, 8), AppUi.dp(activity, 12),
                AppUi.dp(activity, 8), AppUi.dp(activity, 12));
        answer.setBackground(AppUi.rounded(activity, AppUi.CARD_LIGHT, AppUi.BORDER, 12));
        answer.setVisibility(GONE);
        AppUi.addWrap(panel, answer, 8, activity);
        String pronunciation = card.optString("pronunciation", "");
        TextView pronunciationText = AppUi.text(activity, pronunciation, 11, AppUi.MUTED, false);
        pronunciationText.setVisibility(GONE);
        AppUi.addWrap(panel, pronunciationText, 9, activity);

        Button reveal = AppUi.button(activity, "Reveal answer", false);
        Button remembered = AppUi.button(activity, "I remembered", true);
        Button missed = AppUi.button(activity, "Need more practice", false);
        remembered.setEnabled(false);
        AppUi.addWrap(panel, reveal, 7, activity);
        AppUi.addWrap(panel, remembered, 7, activity);
        AppUi.addWrap(panel, missed, 0, activity);
        AlertDialog dialog = new AlertDialog.Builder(activity).setView(panel).create();
        reveal.setOnClickListener(view -> {
            answer.setVisibility(VISIBLE);
            pronunciationText.setVisibility(pronunciation.isEmpty() ? GONE : VISIBLE);
            reveal.setVisibility(GONE);
            remembered.setEnabled(true);
        });
        remembered.setOnClickListener(view -> {
            LanguageLearningEngine.updateReview(card, true, System.currentTimeMillis());
            LearningStore.save(activity, state);
            correctInSession++;
            listener.onAnswer(true, language.name, card.optString("front", ""), card.optString("back", ""));
            dialog.dismiss();
            practicePosition++;
            showPracticeCard(language);
        });
        missed.setOnClickListener(view -> {
            LanguageLearningEngine.updateReview(card, false, System.currentTimeMillis());
            try {
                JSONObject lastMiss = new JSONObject();
                lastMiss.put("languageCode", language.code);
                lastMiss.put("front", card.optString("front", ""));
                lastMiss.put("back", card.optString("back", ""));
                state.put("lastLanguageMiss", lastMiss);
            } catch (JSONException ignored) { }
            LearningStore.save(activity, state);
            listener.onAnswer(false, language.name, card.optString("front", ""), card.optString("back", ""));
            dialog.dismiss();
            practicePosition++;
            showPracticeCard(language);
        });
        dialog.show();
    }

    private void finishPractice(LanguageCatalog.Language language) {
        long elapsed = Math.max(1L, (System.currentTimeMillis() - practiceStartedAt) / 1000L);
        if (correctInSession > 0) {
            listener.onSessionCompleted(language.name, practiceUnitTitle, correctInSession, elapsed);
        }
        new AlertDialog.Builder(activity)
                .setTitle("Practice complete")
                .setMessage("Correct recalls: " + correctInSession + " of " + practiceIndexes.size()
                        + "\nYour missed cards have been scheduled for another review.")
                .setPositiveButton("Done", (dialog, which) -> renderContent())
                .show();
    }
}
