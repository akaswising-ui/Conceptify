package com.conceptify.learning;

import org.junit.Test;
import static org.junit.Assert.*;

public class LearningEngineTest {
    @Test public void progressIsClampedAndZeroTargetIsSafe() {
        assertEquals(33, LearningEngine.progressPercent(1, 3));
        assertEquals(100, LearningEngine.progressPercent(12, 3));
        assertEquals(0, LearningEngine.progressPercent(12, 0));
    }
    @Test public void accuracyUsesCorrectAndIncorrectAttempts() {
        assertEquals(75, LearningEngine.accuracyPercent(3, 1));
        assertEquals(0, LearningEngine.accuracyPercent(0, 0));
    }
    @Test public void durationsUseWholeUnits() {
        assertEquals("12 sec", LearningEngine.formatDuration(12));
        assertEquals("1 min 29 sec", LearningEngine.formatDuration(89));
        assertEquals("1 hr 1 min", LearningEngine.formatDuration(3660));
    }
    @Test public void arithmeticTutorHandlesDivisionByZero() {
        assertTrue(LearningEngine.localTutorReply("12 / 0", "English").contains("undefined"));
        assertTrue(LearningEngine.localTutorReply("12 * 8", "English").contains("96"));
    }
    @Test public void streakOnlyIncrementsOnNextCalendarDay() {
        assertEquals(4, LearningEngine.nextStreak("2026-12-19", 3, "2026-12-20"));
        assertEquals(1, LearningEngine.nextStreak("2026-12-17", 3, "2026-12-20"));
        assertEquals(3, LearningEngine.nextStreak("2026-12-20", 3, "2026-12-20"));
    }
}
