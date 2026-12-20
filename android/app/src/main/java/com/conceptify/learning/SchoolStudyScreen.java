package com.conceptify.learning;

import android.app.Activity;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.Button;
import android.widget.ArrayAdapter;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;

final class SchoolStudyScreen extends LinearLayout {
    interface Listener {
        void onBack();
        void onCorrect(String subject, long elapsedSeconds);
        void onIncorrect();
        void onPreferencesChanged(String board, String schoolClass);
    }

    private static final String[] BOARDS = {
            "CBSE", "ICSE", "ISC", "Haryana Board (HBSE)", "UP Board",
            "Maharashtra Board", "Rajasthan Board", "Other State Board"
    };
    private static final String[] CLASSES = {
            "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"
    };
    private static final String[] SUBJECTS = {
            "Mathematics", "Physics", "Chemistry", "Biology", "Science",
            "Social Science", "History", "Geography", "Civics", "Economics",
            "English", "Hindi", "Sanskrit", "Computer Science"
    };

    private final Activity activity;
    private final Listener listener;
    private final Spinner boardSpinner;
    private final Spinner classSpinner;
    private final Spinner subjectSpinner;
    private final Spinner chapterSpinner;
    private final TextView contextLabel;
    private final LinearLayout content;
    private boolean initializing = true;
    private String activeTool = "notes";
    private String selectedAnswer = "";
    private String feedback = "";
    private boolean answerCorrect;
    private boolean incorrectCounted;
    private long questionStartedAt = System.currentTimeMillis();

    SchoolStudyScreen(Activity activity, String initialBoard, String initialClass,
                      String requestedTopic, Listener listener) {
        super(activity);
        this.activity = activity;
        this.listener = listener;
        setOrientation(VERTICAL);
        setClipChildren(false);
        setClipToPadding(false);

        LinearLayout top = AppUi.row(activity);
        Button back = AppUi.button(activity, "←  Courses", false);
        back.setOnClickListener(view -> listener.onBack());
        top.addView(back, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, AppUi.dp(activity, 42)));
        TextView tag = AppUi.text(activity, "SCHOOL HUB", 10, AppUi.CYAN, true);
        tag.setGravity(Gravity.RIGHT | Gravity.CENTER_VERTICAL);
        top.addView(tag, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.MATCH_PARENT, 1));
        AppUi.addWrap(this, top, 10, activity);

        AppUi.addWrap(this, AppUi.eyebrow(activity, "INDIAN SCHOOL BOARDS"), 3, activity);
        AppUi.addWrap(this, AppUi.text(activity, "Study with a clear plan.", 22, AppUi.TEXT, true), 4, activity);
        AppUi.addWrap(this, AppUi.text(activity,
                "Choose a board, class, subject and chapter for a focused revision space.",
                12, AppUi.MUTED, false), 12, activity);

        LinearLayout filters = AppUi.card(activity);
        LinearLayout firstRow = AppUi.row(activity);
        boardSpinner = createSpinner(BOARDS);
        classSpinner = createSpinner(CLASSES);
        firstRow.addView(createField("BOARD", boardSpinner),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        addHorizontalGap(firstRow, 8);
        firstRow.addView(createField("CLASS", classSpinner),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(filters, firstRow, 10, activity);

        LinearLayout secondRow = AppUi.row(activity);
        subjectSpinner = createSpinner(SUBJECTS);
        chapterSpinner = createSpinner(chaptersFor("Mathematics"));
        secondRow.addView(createField("SUBJECT", subjectSpinner),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        addHorizontalGap(secondRow, 8);
        secondRow.addView(createField("CHAPTER", chapterSpinner),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(filters, secondRow, 10, activity);

        contextLabel = AppUi.text(activity, "", 10, AppUi.MUTED, true);
        contextLabel.setPadding(0, AppUi.dp(activity, 8), 0, 0);
        AppUi.addWrap(filters, contextLabel, 0, activity);
        AppUi.addWrap(this, filters, 12, activity);

        LinearLayout tabs = AppUi.row(activity);
        addToolTab(tabs, "Notes", "notes");
        addToolTab(tabs, "Formulas", "formula");
        addToolTab(tabs, "MCQ", "quiz");
        addToolTab(tabs, "Practice", "practice");
        AppUi.addWrap(this, tabs, 12, activity);

        content = AppUi.column(activity);
        content.setClipChildren(false);
        content.setClipToPadding(false);
        AppUi.addWrap(this, content, 8, activity);
        AppUi.addWrap(this, AppUi.text(activity,
                "Starter revision material for practice. Check your board's official syllabus and textbook for complete chapter coverage.",
                10, AppUi.MUTED, false), 8, activity);

        setSpinnerSelection(boardSpinner, normalizeBoard(initialBoard));
        setSpinnerSelection(classSpinner, normalizeClass(initialClass));
        setSpinnerSelection(subjectSpinner, "Mathematics");
        updateChapterOptions(requestedTopic);
        initializing = false;

        boardSpinner.setOnItemSelectedListener(new SelectionListener(() -> {
            updateContext();
            listener.onPreferencesChanged(selectedBoard(), selectedClass());
        }));
        classSpinner.setOnItemSelectedListener(new SelectionListener(() -> {
            updateContext();
            listener.onPreferencesChanged(selectedBoard(), selectedClass());
        }));
        subjectSpinner.setOnItemSelectedListener(new SelectionListener(() -> {
            updateChapterOptions("");
            resetQuestion();
            updateContext();
            renderContent();
        }));
        chapterSpinner.setOnItemSelectedListener(new SelectionListener(() -> {
            updateContext();
            if ("notes".equals(activeTool)) renderContent();
        }));
        updateContext();
        renderContent();
    }

    private LinearLayout createField(String label, Spinner spinner) {
        LinearLayout field = AppUi.column(activity);
        AppUi.addWrap(field, AppUi.eyebrow(activity, label), 5, activity);
        AppUi.addWrap(field, spinner, 0, activity);
        return field;
    }

    private void addHorizontalGap(LinearLayout row, int widthDp) {
        View gap = new View(activity);
        row.addView(gap, new LinearLayout.LayoutParams(AppUi.dp(activity, widthDp), 1));
    }

    private Spinner createSpinner(String[] values) {
        ArrayAdapter<String> adapter = new ArrayAdapter<String>(
                activity, android.R.layout.simple_spinner_item, values) {
            @Override
            public View getView(int position, View convertView, ViewGroup parent) {
                TextView text = new TextView(activity);
                text.setText(getItem(position));
                text.setTextColor(AppUi.TEXT);
                text.setTextSize(12);
                text.setGravity(Gravity.CENTER_VERTICAL);
                text.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 10),
                        AppUi.dp(activity, 8), AppUi.dp(activity, 10));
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
        spinner.setMinimumHeight(AppUi.dp(activity, 46));
        return spinner;
    }

    private void setSpinnerSelection(Spinner spinner, String value) {
        for (int index = 0; index < spinner.getCount(); index++) {
            if (value.equals(spinner.getItemAtPosition(index))) {
                spinner.setSelection(index);
                return;
            }
        }
    }

    private String normalizeBoard(String value) {
        if (value == null) return "CBSE";
        if ("HBSE".equalsIgnoreCase(value) || "Haryana Board".equalsIgnoreCase(value)) {
            return "Haryana Board (HBSE)";
        }
        return value;
    }

    private String normalizeClass(String value) {
        if (value == null || value.trim().isEmpty()) return "Class 7";
        String clean = value.trim();
        return clean.startsWith("Class ") ? clean : "Class " + clean;
    }

    private void updateChapterOptions(String requestedTopic) {
        String subject = selectedSubject();
        String[] chapters = chaptersFor(subject);
        String desired = requestedTopic == null ? "" : requestedTopic.trim().toLowerCase(java.util.Locale.ROOT);
        int chosen = 0;
        if (!desired.isEmpty()) {
            for (int index = 0; index < chapters.length; index++) {
                String candidate = chapters[index].toLowerCase(java.util.Locale.ROOT);
                if (candidate.contains(desired) || desired.contains(candidate)
                        || (desired.contains("fraction") && candidate.contains("fraction"))) {
                    chosen = index;
                    break;
                }
            }
        }
        boolean oldInitializing = initializing;
        initializing = true;
        chapterSpinner.setAdapter(createSpinnerAdapter(chapters));
        chapterSpinner.setSelection(chosen);
        initializing = oldInitializing;
    }

    private ArrayAdapter<String> createSpinnerAdapter(String[] values) {
        return new ArrayAdapter<String>(activity, android.R.layout.simple_spinner_item, values) {
            @Override
            public View getView(int position, View convertView, ViewGroup parent) {
                TextView text = new TextView(activity);
                text.setText(getItem(position));
                text.setTextColor(AppUi.TEXT);
                text.setTextSize(12);
                text.setGravity(Gravity.CENTER_VERTICAL);
                text.setPadding(AppUi.dp(activity, 10), AppUi.dp(activity, 10),
                        AppUi.dp(activity, 8), AppUi.dp(activity, 10));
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
    }

    private void updateContext() {
        if (contextLabel == null || boardSpinner.getSelectedItem() == null) return;
        contextLabel.setText("●  " + selectedBoard() + "  ·  " + selectedClass()
                + "  ·  " + selectedSubject() + "     REVISION SPACE");
    }

    private String selectedBoard() {
        return String.valueOf(boardSpinner.getSelectedItem());
    }

    private String selectedClass() {
        return String.valueOf(classSpinner.getSelectedItem());
    }

    private String selectedSubject() {
        Object value = subjectSpinner.getSelectedItem();
        return value == null ? "Mathematics" : String.valueOf(value);
    }

    private String selectedChapter() {
        Object value = chapterSpinner.getSelectedItem();
        return value == null ? chaptersFor(selectedSubject())[0] : String.valueOf(value);
    }

    private void addToolTab(LinearLayout tabs, String label, String tool) {
        boolean selected = activeTool.equals(tool);
        TextView tab = AppUi.text(activity, label, 10, selected ? AppUi.CYAN : AppUi.MUTED, true);
        tab.setGravity(Gravity.CENTER);
        tab.setMinHeight(AppUi.dp(activity, 42));
        tab.setBackground(AppUi.rounded(activity,
                selected ? 0xFF123A50 : AppUi.CARD,
                selected ? AppUi.CYAN : AppUi.BORDER, 12));
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        if (tabs.getChildCount() > 0) params.leftMargin = AppUi.dp(activity, 6);
        tabs.addView(tab, params);
        tab.setOnClickListener(view -> {
            activeTool = tool;
            resetQuestion();
            renderContent();
            refreshTabs(tabs);
        });
    }

    private void refreshTabs(LinearLayout tabs) {
        String[] labels = {"Notes", "Formulas", "MCQ", "Practice"};
        String[] tools = {"notes", "formula", "quiz", "practice"};
        for (int index = 0; index < tabs.getChildCount(); index++) {
            TextView tab = (TextView) tabs.getChildAt(index);
            boolean selected = activeTool.equals(tools[index]);
            tab.setTextColor(selected ? AppUi.CYAN : AppUi.MUTED);
            tab.setBackground(AppUi.rounded(activity,
                    selected ? 0xFF123A50 : AppUi.CARD,
                    selected ? AppUi.CYAN : AppUi.BORDER, 12));
        }
    }

    private void resetQuestion() {
        selectedAnswer = "";
        feedback = "";
        answerCorrect = false;
        incorrectCounted = false;
        questionStartedAt = System.currentTimeMillis();
    }

    private void renderContent() {
        content.removeAllViews();
        if ("notes".equals(activeTool)) renderNotes();
        else if ("formula".equals(activeTool)) renderFormulas();
        else renderQuestion();
    }

    private void renderNotes() {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "CHAPTER NOTES · " + selectedClass()), 5, activity);
        AppUi.addWrap(card, AppUi.text(activity, selectedChapter(), 18, AppUi.TEXT, true), 8, activity);
        AppUi.addWrap(card, AppUi.text(activity, notesFor(selectedSubject()), 13, AppUi.MUTED, false), 12, activity);
        LinearLayout tip = AppUi.row(activity);
        tip.setPadding(AppUi.dp(activity, 11), AppUi.dp(activity, 10),
                AppUi.dp(activity, 11), AppUi.dp(activity, 10));
        tip.setBackground(AppUi.rounded(activity, 0x2210B981, 0x5532B78A, 12));
        TextView bulb = AppUi.text(activity, "✦", 16, AppUi.GREEN, true);
        tip.addView(bulb, new LinearLayout.LayoutParams(AppUi.dp(activity, 24),
                ViewGroup.LayoutParams.WRAP_CONTENT));
        TextView tipText = AppUi.text(activity,
                "Study tip: write a short summary in your own words after reading.",
                11, AppUi.TEXT, false);
        tip.addView(tipText, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        AppUi.addWrap(card, tip, 0, activity);
        AppUi.addWrap(content, card, 0, activity);
    }

    private void renderFormulas() {
        LinearLayout card = AppUi.card(activity);
        AppUi.addWrap(card, AppUi.eyebrow(activity, "KEY FORMULAS & QUICK FACTS"), 5, activity);
        AppUi.addWrap(card, AppUi.text(activity, selectedSubject() + " revision sheet", 17,
                AppUi.TEXT, true), 10, activity);
        String[] formulas = formulasFor(selectedSubject());
        for (int index = 0; index < formulas.length; index++) {
            LinearLayout row = AppUi.row(activity);
            TextView number = AppUi.text(activity, String.format(java.util.Locale.ROOT, "%02d", index + 1),
                    10, AppUi.CYAN, true);
            number.setGravity(Gravity.CENTER);
            row.addView(number, new LinearLayout.LayoutParams(AppUi.dp(activity, 32),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            TextView formula = AppUi.text(activity, formulas[index], 12, AppUi.TEXT, true);
            LinearLayout.LayoutParams formulaParams = new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1);
            formulaParams.leftMargin = AppUi.dp(activity, 8);
            row.addView(formula, formulaParams);
            AppUi.addWrap(card, row, 10, activity);
        }
        AppUi.addWrap(content, card, 0, activity);
    }

    private void renderQuestion() {
        Question question = questionFor(selectedSubject());
        LinearLayout card = AppUi.card(activity);
        LinearLayout questionHeader = AppUi.row(activity);
        questionHeader.addView(AppUi.text(activity,
                "quiz".equals(activeTool) ? "QUICK MCQ" : "PRACTICE SET · QUESTION 01",
                10, AppUi.CYAN, true),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        questionHeader.addView(AppUi.text(activity, "+20 XP", 10, AppUi.GREEN, true));
        AppUi.addWrap(card, questionHeader, 10, activity);
        AppUi.addWrap(card, AppUi.text(activity, question.prompt, 17, AppUi.TEXT, true), 13, activity);

        for (int index = 0; index < question.options.length; index++) {
            String option = question.options[index];
            boolean selected = option.equals(selectedAnswer);
            boolean correctChoice = selected && answerCorrect;
            boolean wrongChoice = selected && !answerCorrect && !feedback.isEmpty();
            LinearLayout answer = AppUi.row(activity);
            answer.setPadding(AppUi.dp(activity, 13), AppUi.dp(activity, 13),
                    AppUi.dp(activity, 13), AppUi.dp(activity, 13));
            answer.setMinimumHeight(AppUi.dp(activity, 52));
            answer.setBackground(AppUi.rounded(activity,
                    correctChoice ? 0x2210B981 : wrongChoice ? 0x33F87185 : AppUi.CARD_LIGHT,
                    correctChoice ? AppUi.GREEN : wrongChoice ? AppUi.RED : AppUi.BORDER, 13));
            TextView label = AppUi.text(activity, String.valueOf((char) ('A' + index)),
                    11, selected ? AppUi.CYAN : AppUi.MUTED, true);
            label.setGravity(Gravity.CENTER);
            answer.addView(label, new LinearLayout.LayoutParams(AppUi.dp(activity, 25),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            TextView value = AppUi.text(activity, option, 13, AppUi.TEXT, selected);
            LinearLayout.LayoutParams valueParams = new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1);
            valueParams.leftMargin = AppUi.dp(activity, 8);
            answer.addView(value, valueParams);
            TextView indicator = AppUi.text(activity,
                    correctChoice ? "✓" : "›", 16,
                    correctChoice ? AppUi.GREEN : AppUi.MUTED, true);
            answer.addView(indicator);
            answer.setClickable(!answerCorrect);
            answer.setOnClickListener(view -> chooseAnswer(option));
            AppUi.addWrap(card, answer, 8, activity);
        }

        if (!feedback.isEmpty()) {
            LinearLayout feedbackCard = AppUi.row(activity);
            feedbackCard.setPadding(AppUi.dp(activity, 11), AppUi.dp(activity, 10),
                    AppUi.dp(activity, 11), AppUi.dp(activity, 10));
            feedbackCard.setBackground(AppUi.rounded(activity,
                    answerCorrect ? 0x2210B981 : 0x33F87185,
                    answerCorrect ? 0x5532B78A : 0x66F87185, 12));
            TextView mark = AppUi.text(activity, answerCorrect ? "✓" : "!",
                    16, answerCorrect ? AppUi.GREEN : AppUi.RED, true);
            feedbackCard.addView(mark, new LinearLayout.LayoutParams(AppUi.dp(activity, 24),
                    ViewGroup.LayoutParams.WRAP_CONTENT));
            LinearLayout copy = AppUi.column(activity);
            AppUi.addWrap(copy, AppUi.text(activity,
                    answerCorrect ? "Correct answer" : "Review and try again",
                    12, answerCorrect ? AppUi.GREEN : AppUi.RED, true), 3, activity);
            AppUi.addWrap(copy, AppUi.text(activity, feedback, 11, AppUi.TEXT, false), 0, activity);
            feedbackCard.addView(copy, new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1));
            AppUi.addWrap(card, feedbackCard, 8, activity);
        }

        if (answerCorrect) {
            Button again = AppUi.button(activity, "Try another round", false);
            again.setOnClickListener(view -> {
                resetQuestion();
                renderContent();
            });
            AppUi.addWrap(card, again, 0, activity);
        }
        AppUi.addWrap(content, card, 0, activity);
    }

    private void chooseAnswer(String option) {
        if (answerCorrect) return;
        Question question = questionFor(selectedSubject());
        selectedAnswer = option;
        int[] scoring = NativeCore.scoreBatch(
                new String[]{option}, new String[]{question.answer}, new int[]{20});
        answerCorrect = scoring.length > 0 && scoring[0] == 1;
        int earnedPoints = scoring.length > 1 ? scoring[1] : 0;
        feedback = answerCorrect
                ? question.explanation + " · +" + earnedPoints + " points."
                : question.explanation;
        if (answerCorrect) {
            long elapsed = Math.max(1L, (System.currentTimeMillis() - questionStartedAt) / 1000L);
            listener.onCorrect(selectedSubject(), elapsed);
        } else if (!incorrectCounted) {
            incorrectCounted = true;
            listener.onIncorrect();
        }
        renderContent();
    }

    private String[] chaptersFor(String subject) {
        switch (subject) {
            case "Mathematics": return new String[]{"Number Systems", "Fractions & Decimals", "Algebra Basics", "Geometry"};
            case "Physics": return new String[]{"Motion", "Force and Laws of Motion", "Light", "Electricity"};
            case "Chemistry": return new String[]{"Matter and Its Nature", "Atoms and Molecules", "Elements and Compounds", "Chemical Reactions"};
            case "Biology": return new String[]{"Cell Structure", "Life Processes", "Plant Tissues", "Human Body Systems"};
            case "English": return new String[]{"Parts of Speech", "Reading Comprehension", "Tenses", "Writing Skills"};
            case "Hindi": return new String[]{"संज्ञा और सर्वनाम", "क्रिया और काल", "अपठित गद्यांश", "लेखन कौशल"};
            case "Computer Science": return new String[]{"Algorithms", "Data and Variables", "Conditions", "Loops"};
            default: return new String[]{"Introduction", "Key ideas", "Examples", "Revision questions"};
        }
    }

    private String notesFor(String subject) {
        switch (subject) {
            case "Mathematics": return "Work from a known value, write each operation clearly, and check the result using the reverse operation.";
            case "Physics": return "Describe a physical quantity with its value and unit. Draw a labelled diagram when a question describes a process.";
            case "Chemistry": return "A chemical equation represents a reaction. Count each type of atom on both sides when checking whether it is balanced.";
            case "Biology": return "A cell is the basic structural and functional unit of life. Use labelled diagrams to revise organelles and their roles.";
            default: return "Read the chapter, identify its central idea, note important terms and compare examples. Match the material with your current board textbook.";
        }
    }

    private String[] formulasFor(String subject) {
        switch (subject) {
            case "Mathematics": return new String[]{"Rectangle area = length × breadth", "Rectangle perimeter = 2 × (length + breadth)", "Speed = distance ÷ time"};
            case "Physics": return new String[]{"Speed = distance ÷ time", "Force = mass × acceleration", "Work = force × displacement"};
            case "Chemistry": return new String[]{"Water: H₂O", "Carbon dioxide: CO₂", "Common salt: NaCl"};
            case "Biology": return new String[]{"Photosynthesis: carbon dioxide + water → glucose + oxygen", "Cell → tissue → organ → organ system"};
            default: return new String[]{"Review key terms and definitions", "Write one worked example", "Summarise the chapter in your own words"};
        }
    }

    private Question questionFor(String subject) {
        switch (subject) {
            case "Mathematics": return new Question("What is 3/4 + 1/4?",
                    new String[]{"1/2", "1", "2", "3/8"}, "1",
                    "The denominators are equal, so add the numerators: (3 + 1) / 4 = 1.");
            case "Physics": return new Question("What is the SI unit of force?",
                    new String[]{"Joule", "Watt", "Newton", "Pascal"}, "Newton",
                    "Force is measured in newtons (N).");
            case "Chemistry": return new Question("What is the chemical formula of water?",
                    new String[]{"CO₂", "H₂O", "O₂", "NaCl"}, "H₂O",
                    "A water molecule contains two hydrogen atoms and one oxygen atom.");
            case "Biology": return new Question("Which organelle is known as the powerhouse of the cell?",
                    new String[]{"Nucleus", "Mitochondrion", "Ribosome", "Cell wall"}, "Mitochondrion",
                    "Mitochondria release usable energy during cellular respiration.");
            case "Science": return new Question("Which state of matter has a fixed volume and fixed shape?",
                    new String[]{"Gas", "Liquid", "Solid", "Plasma"}, "Solid",
                    "A solid has a definite shape and volume.");
            case "Social Science": return new Question("Which document lays down the basic rules of government in India?",
                    new String[]{"A novel", "The Constitution", "A newspaper", "A timetable"}, "The Constitution",
                    "The Constitution establishes the framework and basic principles of government.");
            case "History": return new Question("Which source can help historians study the past?",
                    new String[]{"Only guesses", "Coins and inscriptions", "Weather forecast", "Traffic signs"}, "Coins and inscriptions",
                    "Material sources such as coins and inscriptions provide evidence about earlier societies.");
            case "Geography": return new Question("What does a map scale show?",
                    new String[]{"The map title", "The relation between map distance and ground distance", "Only directions", "The weather"},
                    "The relation between map distance and ground distance",
                    "A map scale relates a measured distance on the map to the actual distance on the ground.");
            case "Civics": return new Question("What is the main role of a constitution?",
                    new String[]{"Set basic rules for governance", "Predict rainfall", "List sports scores", "Describe planets"},
                    "Set basic rules for governance",
                    "A constitution sets out core rules, institutions and rights in a political system.");
            case "Economics": return new Question("What is a budget?",
                    new String[]{"A plan for income and expenditure", "A map", "A poem", "A type of soil"},
                    "A plan for income and expenditure",
                    "A budget plans expected income and spending over a period.");
            case "English": return new Question("Which word is an adjective in “The bright star shines”?",
                    new String[]{"star", "shines", "bright", "the"}, "bright",
                    "Bright describes the noun “star”, so it is an adjective.");
            case "Hindi": return new Question("“सुंदर” शब्द किसका उदाहरण है?",
                    new String[]{"संज्ञा", "क्रिया", "विशेषण", "सर्वनाम"}, "विशेषण",
                    "सुंदर किसी संज्ञा की विशेषता बताता है, इसलिए यह विशेषण है।");
            case "Sanskrit": return new Question("What does “विद्या” mean?",
                    new String[]{"Water", "Knowledge", "Friend", "Book"}, "Knowledge",
                    "विद्या means knowledge or learning.");
            default: return new Question("Which structure repeats a block while a condition is true?",
                    new String[]{"Comment", "Loop", "Constant", "String"}, "Loop",
                    "A loop repeats instructions while its condition permits it.");
        }
    }

    private static final class Question {
        final String prompt;
        final String[] options;
        final String answer;
        final String explanation;

        Question(String prompt, String[] options, String answer, String explanation) {
            this.prompt = prompt;
            this.options = options;
            this.answer = answer;
            this.explanation = explanation;
        }
    }

    private interface SelectionChanged {
        void changed();
    }

    private final class SelectionListener implements AdapterView.OnItemSelectedListener {
        private final SelectionChanged callback;
        SelectionListener(SelectionChanged callback) { this.callback = callback; }
        @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
            if (!initializing) callback.changed();
        }
        @Override public void onNothingSelected(AdapterView<?> parent) { }
    }
}
