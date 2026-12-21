package com.conceptify.learning;

import android.webkit.JavascriptInterface;

public final class NativeLearningBridge {
    @JavascriptInterface
    public double activityPoints(String kind, double customPoints, boolean hasCustomPoints) {
        return LearningCore.activityPoints(kind, customPoints, hasCustomPoints);
    }

    @JavascriptInterface
    public int heartsAfterMistake(int currentHearts) {
        return LearningCore.heartsAfterMistake(currentHearts);
    }

    @JavascriptInterface
    public double progressAfter(double currentProgress, double delta) {
        return LearningCore.progressAfter(currentProgress, delta);
    }

    @JavascriptInterface
    public boolean isChapterUnlocked(int chapterIndex, int nextUnlockedIndex, boolean isComplete) {
        return LearningCore.isChapterUnlocked(chapterIndex, nextUnlockedIndex, isComplete);
    }

    @JavascriptInterface
    public boolean answerCorrect(String candidate, String expected) {
        return LearningCore.answerCorrect(candidate, expected);
    }

    @JavascriptInterface
    public String runtimeInfo() {
        return LearningCore.runtimeInfo();
    }
}
