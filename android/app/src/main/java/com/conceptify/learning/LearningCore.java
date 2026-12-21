package com.conceptify.learning;

public final class LearningCore {
    static {
        System.loadLibrary("conceptify_core");
        System.loadLibrary("conceptify_jni");
    }

    private LearningCore() {
    }

    private static native double nativeActivityPoints(
            String kind, double customPoints, boolean hasCustomPoints);
    private static native int nativeHeartsAfterMistake(int currentHearts);
    private static native double nativeProgressAfter(double currentProgress, double delta);
    private static native boolean nativeIsChapterUnlocked(int chapterIndex, int nextUnlockedIndex, boolean isComplete);
    private static native boolean nativeAnswerCorrect(String candidate, String expected);
    private static native String nativeRuntimeInfo();

    public static double activityPoints(
            String kind, double customPoints, boolean hasCustomPoints) {
        return nativeActivityPoints(kind, customPoints, hasCustomPoints);
    }

    public static int heartsAfterMistake(int currentHearts) {
        return nativeHeartsAfterMistake(currentHearts);
    }

    public static double progressAfter(double currentProgress, double delta) {
        return nativeProgressAfter(currentProgress, delta);
    }

    public static boolean isChapterUnlocked(int chapterIndex, int nextUnlockedIndex, boolean isComplete) {
        return nativeIsChapterUnlocked(chapterIndex, nextUnlockedIndex, isComplete);
    }

    public static boolean answerCorrect(String candidate, String expected) {
        return nativeAnswerCorrect(candidate, expected);
    }

    public static String runtimeInfo() {
        return nativeRuntimeInfo();
    }
}
