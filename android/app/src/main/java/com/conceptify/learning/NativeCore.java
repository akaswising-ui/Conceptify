package com.conceptify.learning;

import java.nio.charset.StandardCharsets;

public final class NativeCore {
    static final int SUBMISSION_INCOMPLETE = 0;
    static final int SUBMISSION_VALID = 1;
    static final int SUBMISSION_UNSAFE = 2;
    static final int SUBMISSION_TOO_LARGE = 3;

    private static final boolean LOADED;

    static {
        boolean loaded;
        try {
            System.loadLibrary("conceptify_jni");
            loaded = true;
        } catch (UnsatisfiedLinkError | SecurityException failure) {
            loaded = false;
        }
        LOADED = loaded;
    }

    private NativeCore() { }

    public static boolean isLoaded() { return LOADED; }

    public static int progressPercent(long value, long target) {
        if (LOADED) return nativeProgressPercent(Math.max(0L, value), Math.max(0L, target));
        if (target <= 0L) return 0;
        return (int) Math.max(0L, Math.min(100L, Math.round((double) Math.max(0L, value) * 100.0 / target)));
    }

    public static int accuracyPercent(long correct, long incorrect) {
        if (LOADED) return nativeAccuracy(Math.max(0L, correct), Math.max(0L, incorrect));
        long c = Math.max(0L, correct);
        long w = Math.max(0L, incorrect);
        double total = (double) c + (double) w;
        return total == 0.0 ? 0 : (int) Math.round(c * 100.0 / total);
    }

    public static int xpForActivity(int activityType) {
        if (LOADED) return nativeXpForActivity(Math.max(0, activityType));
        switch (activityType) {
            case 0: return 5;
            case 1: return 10;
            case 2: return 20;
            case 3: return 35;
            case 4: return 15;
            case 5: return 20;
            default: return 5;
        }
    }

    public static int srsInterval(int repetitions, int intervalDays, int quality, float easeFactor) {
        int safeRepetitions = Math.max(0, repetitions);
        int safeInterval = Math.max(0, intervalDays);
        int safeQuality = Math.max(0, Math.min(5, quality));
        float safeEase = Math.max(1.3f, Math.min(2.5f, Float.isFinite(easeFactor) ? easeFactor : 2.5f));
        if (LOADED) return nativeSrsInterval(safeRepetitions, safeInterval, safeQuality, safeEase);
        if (safeQuality < 3) return 1;
        if (safeRepetitions == 0) return 1;
        if (safeRepetitions == 1) return 6;
        return Math.max(1, Math.min(3650, Math.round(safeInterval * safeEase)));
    }

    public static String formatDuration(long seconds) {
        long value = Math.max(0L, seconds);
        if (LOADED) return nativeFormatDuration(value);
        long hours = value / 3600L;
        long minutes = (value % 3600L) / 60L;
        long secs = value % 60L;
        if (hours > 0L) return hours + " hr " + minutes + " min";
        if (minutes > 0L) return minutes + " min" + (secs > 0L ? " " + secs + " sec" : "");
        return secs + " sec";
    }

    public static boolean validateSource(int language, String source) {
        if (source == null || source.trim().isEmpty()) return false;
        return LOADED && nativeValidateSource(language, source) == 1;
    }

    public static int[] searchVocabulary(String[] entries, String query, int limit) {
        String[] safeEntries = entries == null ? new String[0] : entries;
        String safeQuery = query == null ? "" : query.trim();
        int safeLimit = Math.max(1, Math.min(100, limit));
        if (safeEntries.length == 0 || safeEntries.length > 50000
                || safeQuery.length() > 128) return new int[0];
        if (LOADED) {
            int[] result = nativeSearchVocabulary(safeEntries, safeQuery, safeLimit);
            return result == null ? new int[0] : result;
        }
        java.util.ArrayList<Integer> matches = new java.util.ArrayList<>();
        java.util.ArrayList<Integer> scores = new java.util.ArrayList<>();
        for (int index = 0; index < safeEntries.length; index++) {
            int score = vocabularyMatchScore(safeEntries[index], safeQuery);
            if (score > 0) {
                matches.add(index);
                scores.add(score);
            }
        }
        java.util.ArrayList<Integer> order = new java.util.ArrayList<>();
        for (int index = 0; index < matches.size(); index++) order.add(index);
        order.sort((left, right) -> {
            int compared = Integer.compare(scores.get(right), scores.get(left));
            return compared != 0 ? compared : Integer.compare(matches.get(left), matches.get(right));
        });
        int count = Math.min(safeLimit, order.size());
        int[] result = new int[count];
        for (int index = 0; index < count; index++) result[index] = matches.get(order.get(index));
        return result;
    }

    public static int[] scoreBatch(String[] answers, String[] expected, int[] weights) {
        if (answers == null || expected == null || answers.length == 0
                || answers.length > 10000 || expected.length != answers.length
                || (weights != null && weights.length != answers.length)) return new int[]{0, 0};
        if (LOADED) {
            int[] result = nativeScoreBatch(answers, expected, weights);
            return result == null || result.length < 2 ? new int[]{0, 0} : result;
        }
        long correct = 0L;
        long points = 0L;
        for (int index = 0; index < answers.length; index++) {
            String answer = answers[index] == null ? "" : answers[index].trim();
            String solution = expected[index] == null ? "" : expected[index].trim();
            if (!answer.equalsIgnoreCase(solution)) continue;
            correct++;
            points += weights == null ? 1L : Math.max(0, weights[index]);
        }
        return new int[]{(int) Math.min(Integer.MAX_VALUE, correct),
                (int) Math.min(Integer.MAX_VALUE, points)};
    }

    public static int validateSubmission(int language, String source, String requiredToken) {
        if (source == null || requiredToken == null || source.trim().isEmpty()
                || requiredToken.trim().isEmpty()) return 0;
        if (source.getBytes(StandardCharsets.UTF_8).length > 65536
                || requiredToken.getBytes(StandardCharsets.UTF_8).length > 256) return 3;
        if (!source.contains(requiredToken) || !CodingCatalog.balancedDelimiters(source)) return 0;
        String compact = source.toLowerCase(java.util.Locale.ROOT).replaceAll("\\s+", "");
        String[] unsafe = {"while(true)", "while(1)", "for(;;)", "loop{",
                "processbuilder", "runtime.getruntime", "std::process::command",
                "std::fs::", "std::net::", "system(", "popen(", "fork(",
                "execve(", "createprocess(", "unsafe{", "unsafe "};
        for (String pattern : unsafe) if (compact.contains(pattern)) return 2;
        if (language < 0 || language > 3) return 0;
        if (language == 0 && !(source.contains("public static void main")
                || source.contains("static void main"))) return 0;
        if (language == 1 && !(source.contains("int main") || source.contains("auto main"))) return 0;
        if (language == 2 && !source.contains("fn main")) return 0;
        return LOADED ? nativeValidateSubmission(language, source, requiredToken) : 1;
    }

    public static boolean validateAcademicRecord(String boardId, String academicYear,
                                                 String schoolClass, String medium,
                                                 String subject, String chapter,
                                                 String topic, String body) {
        if (boardId == null || academicYear == null || schoolClass == null
                || medium == null || subject == null || chapter == null
                || topic == null || body == null) return false;
        String board = boardId.trim();
        String year = academicYear.trim();
        String grade = schoolClass.trim();
        String language = medium.trim();
        String course = subject.trim();
        String section = chapter.trim();
        String concept = topic.trim();
        if (!board.matches("[a-z0-9_-]{2,64}") || !year.matches("[0-9]{4}-[0-9]{2}")
                || !validAcademicYear(year) || !validSchoolClass(grade)
                || language.isEmpty() || language.length() > 40
                || course.isEmpty() || course.length() > 80
                || section.isEmpty() || section.length() > 120
                || concept.isEmpty() || concept.length() > 120
                || body.trim().isEmpty()
                || body.getBytes(StandardCharsets.UTF_8).length > 24000
                || hasForbiddenControl(board) || hasForbiddenControl(year)
                || hasForbiddenControl(grade) || hasForbiddenControl(language)
                || hasForbiddenControl(course) || hasForbiddenControl(section)
                || hasForbiddenControl(concept) || hasDisallowedBodyControl(body)) return false;
        return !LOADED || nativeValidateAcademicRecord(board, year, grade,
                language, course, section, concept, body) == 1;
    }

    private static boolean validAcademicYear(String value) {
        try {
            int start = Integer.parseInt(value.substring(0, 4));
            int end = Integer.parseInt(value.substring(5, 7));
            return end == (start + 1) % 100;
        } catch (RuntimeException invalid) {
            return false;
        }
    }

    private static boolean validSchoolClass(String value) {
        String normalized = value.trim().replaceFirst("(?i)^class\\s*", "");
        if (!normalized.matches("[0-9]{1,2}")) return false;
        try {
            int grade = Integer.parseInt(normalized);
            return grade >= 1 && grade <= 12;
        } catch (NumberFormatException invalid) {
            return false;
        }
    }

    private static boolean hasDisallowedBodyControl(String value) {
        for (int index = 0; index < value.length(); index++) {
            char character = value.charAt(index);
            if (Character.isISOControl(character) && character != '\n'
                    && character != '\r' && character != '\t') return true;
        }
        return false;
    }

    public static boolean validateVocabularyEntry(String languageCode, String word,
                                                  String reading, String meaning) {
        if (languageCode == null || word == null || reading == null || meaning == null) return false;
        String code = languageCode.trim();
        String target = word.trim();
        String pronunciation = reading.trim();
        String definition = meaning.trim();
        if (!code.matches("[A-Za-z]{2,8}") || target.isEmpty() || definition.isEmpty()
                || target.getBytes(StandardCharsets.UTF_8).length > 512
                || pronunciation.getBytes(StandardCharsets.UTF_8).length > 512
                || definition.getBytes(StandardCharsets.UTF_8).length > 2048
                || hasForbiddenControl(target)
                || hasForbiddenControl(pronunciation) || hasForbiddenControl(definition)) return false;
        if ("zh".equals(code) && !containsHan(target)) return false;
        if ("ja".equals(code) && !containsJapaneseScript(target)) return false;
        return !LOADED || nativeValidateVocabularyEntry(code, target, pronunciation, definition) == 1;
    }

    private static int vocabularyMatchScore(String entry, String query) {
        String value = entry == null ? "" : entry;
        if (query.isEmpty()) return 1;
        String lowerQuery = query.toLowerCase(java.util.Locale.ROOT);
        if (value.equalsIgnoreCase(query)) return 1000;
        String[] fields = value.split("[\\t\\n]", -1);
        for (String field : fields) if (field.equalsIgnoreCase(query)) return 1000;
        for (String field : fields) if (field.toLowerCase(java.util.Locale.ROOT).startsWith(lowerQuery)) return 700;
        for (String field : fields) if (field.toLowerCase(java.util.Locale.ROOT).contains(lowerQuery)) return 300;
        return 0;
    }

    private static boolean hasForbiddenControl(String value) {
        for (int index = 0; index < value.length(); index++) {
            char character = value.charAt(index);
            if (Character.isISOControl(character)) return true;
        }
        return false;
    }

    private static boolean containsHan(String value) {
        for (int offset = 0; offset < value.length();) {
            int codePoint = value.codePointAt(offset);
            Character.UnicodeBlock block = Character.UnicodeBlock.of(codePoint);
            if (block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS
                    || block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS_EXTENSION_A
                    || block == Character.UnicodeBlock.CJK_COMPATIBILITY_IDEOGRAPHS
                    || (codePoint >= 0x20000 && codePoint <= 0x2CEAF)) return true;
            offset += Character.charCount(codePoint);
        }
        return false;
    }

    private static boolean containsJapaneseScript(String value) {
        for (int offset = 0; offset < value.length();) {
            int codePoint = value.codePointAt(offset);
            Character.UnicodeBlock block = Character.UnicodeBlock.of(codePoint);
            if (block == Character.UnicodeBlock.HIRAGANA
                    || block == Character.UnicodeBlock.KATAKANA
                    || block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS
                    || block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS_EXTENSION_A
                    || block == Character.UnicodeBlock.CJK_COMPATIBILITY_IDEOGRAPHS) return true;
            offset += Character.charCount(codePoint);
        }
        return false;
    }

    private static native int nativeProgressPercent(long value, long target);
    private static native int nativeAccuracy(long correct, long incorrect);
    private static native int nativeXpForActivity(int activityType);
    private static native String nativeFormatDuration(long seconds);
    private static native int nativeSrsInterval(int repetitions, int intervalDays, int quality, float easeFactor);
    private static native int nativeValidateSource(int language, String source);
    private static native int[] nativeSearchVocabulary(String[] entries, String query, int limit);
    private static native int[] nativeScoreBatch(String[] answers, String[] expected, int[] weights);
    private static native int nativeValidateSubmission(int language, String source, String requiredToken);
    private static native int nativeValidateVocabularyEntry(String languageCode, String word,
                                                            String reading, String meaning);
    private static native int nativeValidateAcademicRecord(String boardId, String academicYear,
                                                            String schoolClass, String medium,
                                                            String subject, String chapter,
                                                            String topic, String body);
}
