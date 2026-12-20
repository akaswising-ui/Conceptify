package com.conceptify.learning;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class LearningEngine {
    public static final int ACTIVITY_TUTOR = 0;
    public static final int ACTIVITY_LESSON = 1;
    public static final int ACTIVITY_QUIZ = 2;
    public static final int ACTIVITY_CODE = 3;
    public static final int ACTIVITY_LANGUAGE = 4;
    public static final int ACTIVITY_SCHOOL = 5;
    private static final Pattern ARITHMETIC =
            Pattern.compile("(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*/])\\s*(-?\\d+(?:\\.\\d+)?)");

    private LearningEngine() { }

    public static int progressPercent(long value, long target) { return NativeCore.progressPercent(value, target); }
    public static int accuracyPercent(long correct, long incorrect) { return NativeCore.accuracyPercent(correct, incorrect); }
    public static int xpForActivity(int activityType) { return NativeCore.xpForActivity(activityType); }
    public static String formatDuration(long seconds) { return NativeCore.formatDuration(seconds); }
    public static String todayKey() { return LocalDate.now().toString(); }

    public static int nextStreak(String previousDate, int previousStreak, String today) {
        int streak = Math.max(0, previousStreak);
        if (today == null || today.isEmpty()) return streak;
        if (today.equals(previousDate)) return Math.max(1, streak);
        try {
            LocalDate current = LocalDate.parse(today);
            LocalDate previous = LocalDate.parse(previousDate);
            return ChronoUnit.DAYS.between(previous, current) == 1L ? streak + 1 : 1;
        } catch (RuntimeException ignored) {
            return 1;
        }
    }

    public static String localTutorReply(String message, String language) {
        String query = message == null ? "" : message.trim().toLowerCase(Locale.ROOT);
        boolean hindi = "Hindi".equalsIgnoreCase(language);
        if (query.isEmpty()) return hindi ? "अपना सवाल लिखें।" : "Write a question to begin.";
        Matcher matcher = ARITHMETIC.matcher(query);
        if (matcher.find()) {
            double left = Double.parseDouble(matcher.group(1));
            double right = Double.parseDouble(matcher.group(3));
            String operator = matcher.group(2);
            if (operator.equals("/") && right == 0.0) return hindi ? "शून्य से भाग परिभाषित नहीं है।" : "Division by zero is undefined.";
            double result;
            switch (operator) {
                case "+": result = left + right; break;
                case "-": result = left - right; break;
                case "*": result = left * right; break;
                default: result = left / right;
            }
            String formatted = String.format(Locale.US, "%.6f", result).replaceAll("\\.?0+$", "");
            return hindi
                    ? "चरण-दर-चरण: " + left + " " + operator + " " + right + " = " + formatted + "।"
                    : "Step by step: " + left + " " + operator + " " + right + " = " + formatted + ".";
        }
        if (query.contains("photosynthesis") || query.contains("प्रकाश संश्लेषण")) {
            return hindi
                    ? "प्रकाश संश्लेषण में हरे पौधे प्रकाश ऊर्जा से पानी और कार्बन डाइऑक्साइड का उपयोग करके ग्लूकोज़ बनाते हैं और ऑक्सीजन छोड़ते हैं।"
                    : "Photosynthesis is how green plants use light energy to make glucose from water and carbon dioxide, releasing oxygen.";
        }
        if (query.contains("variable") || query.contains("java") || query.contains("rust")
                || query.contains("c++") || query.contains("coding")) {
            return hindi
                    ? "Variable डेटा रखने के लिए दिया गया नाम है। हर statement के बाद variable का नया मान लिखकर code को trace करें।"
                    : "A variable is a named place to store data. Trace each statement and write the variable value after every step.";
        }
        if (query.contains("fraction") || query.contains("algebra") || query.contains("math")) {
            return hindi
                    ? "पहले दिए गए मान लिखें, फिर लागू नियम चुनें। हर चरण अलग पंक्ति में हल करें और उलटी गणना से उत्तर जाँचें।"
                    : "List the known values, choose the rule that applies, solve one line at a time, then verify with the inverse operation.";
        }
        if (query.contains("chinese") || query.contains("mandarin") || query.contains("你好")) {
            return hindi
                    ? "你好 (nǐ hǎo) का अर्थ नमस्ते है। nǐ तीसरे स्वर और hǎo भी तीसरे स्वर के साथ बोला जाता है।"
                    : "你好 (nǐ hǎo) means hello. Both syllables use the third tone in this written form.";
        }
        return hindi
                ? "मैं अभी सीमित offline study helper हूँ, connected generative-AI model नहीं। अपना विषय और प्रश्न थोड़ा स्पष्ट लिखें।"
                : "I am the built-in offline study helper, not a connected generative-AI model. Add the subject and exact question so I can help with the available study rules.";
    }
}
