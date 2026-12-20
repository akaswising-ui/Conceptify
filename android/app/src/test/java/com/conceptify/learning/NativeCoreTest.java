package com.conceptify.learning;

import org.junit.Test;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public final class NativeCoreTest {
    @Test
    public void vocabularySearchRanksExactHanziAndFindsReadingAndMeaning() {
        String[] entries = {
                "你好\tnǐ hǎo\thello",
                "你好世界\tnǐ hǎo shì jiè\thello world",
                "再见\tzài jiàn\tgoodbye"
        };
        int[] exact = NativeCore.searchVocabulary(entries, "你好", 10);
        assertTrue(exact.length >= 2);
        assertEquals(0, exact[0]);
        assertEquals(1, exact[1]);

        int[] reading = NativeCore.searchVocabulary(entries, "zài", 10);
        assertArrayEquals(new int[]{2}, reading);

        int[] meaning = NativeCore.searchVocabulary(entries, "goodbye", 10);
        assertArrayEquals(new int[]{2}, meaning);
    }

    @Test
    public void batchScoringReturnsCorrectCountAndWeightedPoints() {
        int[] result = NativeCore.scoreBatch(
                new String[]{"A", "b", "wrong", "  yes "},
                new String[]{"a", "B", "right", "yes"},
                new int[]{5, 10, 20, 25});
        assertArrayEquals(new int[]{3, 40}, result);
        assertArrayEquals(new int[]{0, 0},
                NativeCore.scoreBatch(new String[]{"a"}, new String[]{"a", "b"}, null));
    }

    @Test
    public void rustSubmissionPreflightChecksTokensAndUnsafePatterns() {
        assertEquals(NativeCore.SUBMISSION_VALID,
                NativeCore.validateSubmission(3, "print('hello')", "print"));
        assertEquals(NativeCore.SUBMISSION_INCOMPLETE,
                NativeCore.validateSubmission(3, "print('hello'", "print"));
        assertEquals(NativeCore.SUBMISSION_UNSAFE,
                NativeCore.validateSubmission(3, "while(true) { print('hello'); }", "print"));
        assertEquals(NativeCore.SUBMISSION_UNSAFE,
                NativeCore.validateSubmission(3, "system('id')", "system"));
        assertEquals(NativeCore.SUBMISSION_TOO_LARGE,
                NativeCore.validateSubmission(3, "x".repeat(65537), "x"));
    }

    @Test
    public void academicRecordsRequireConsistentYearAndClassMetadata() {
        assertTrue(NativeCore.validateAcademicRecord("hbse", "2026-27",
                "Class 10", "Hindi", "Science", "Life Processes",
                "Photosynthesis", "Green plants make food using light energy."));
        assertFalse(NativeCore.validateAcademicRecord("hbse", "2026-29",
                "Class 10", "Hindi", "Science", "Life Processes",
                "Photosynthesis", "Green plants make food."));
        assertFalse(NativeCore.validateAcademicRecord("hbse", "2026-27",
                "Class 13", "Hindi", "Science", "Life Processes",
                "Photosynthesis", "Green plants make food."));
        assertFalse(NativeCore.validateAcademicRecord("hbse", "2026-27",
                "Class 10", "Hindi", "Science", "Life Processes",
                "Photosynthesis", "x".repeat(24001)));
    }

    @Test
    public void vocabularyValidationChecksCjkScriptAndBounds() {
        assertTrue(NativeCore.validateVocabularyEntry("zh", "你好", "nǐ hǎo", "hello"));
        assertTrue(NativeCore.validateVocabularyEntry("ja", "こんにちは", "konnichiwa", "hello"));
        assertFalse(NativeCore.validateVocabularyEntry("zh", "hello", "hello", "hello"));
        assertFalse(NativeCore.validateVocabularyEntry("ja", "hello", "hello", "hello"));
        assertFalse(NativeCore.validateVocabularyEntry("zh", "你好", "", "bad\u0001meaning"));
    }
}
