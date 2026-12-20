package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

import java.util.List;

import static org.junit.Assert.*;

public final class AcademicLearningEngineTest {
    @Test
    public void sourceCatalogCoversTwelveClassesAndCurrentBoards() {
        assertEquals(12, AcademicSourceCatalog.classes().length);
        assertEquals(8, AcademicSourceCatalog.boardCount());
        assertEquals("hbse", AcademicSourceCatalog.boardId("HBSE"));
        assertEquals("maharashtra", AcademicSourceCatalog.boardId("Maharashtra State Board"));
        assertTrue(AcademicSourceCatalog.sourcesForBoard("cbse").length >= 3);
        assertTrue(AcademicSourceCatalog.sourcesForBoard("hbse").length >= 4);
        assertTrue(AcademicSourceCatalog.sourcesForBoard("icse").length >= 3);
        assertEquals(AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR, "2026-27");
    }

    @Test
    public void proofreaderNormalisesSpacingButRequiresHumanReview() {
        AcademicProofreader.Result result = AcademicProofreader.inspect("A  short sentence !");
        assertTrue(result.passed);
        assertEquals("A short sentence!", result.normalizedText);
        assertTrue(result.corrections.length >= 2);

        AcademicProofreader.Result devanagari = AcademicProofreader.inspect("ा गलत शुरुआत");
        assertFalse(devanagari.passed);
        assertTrue(devanagari.issues[0].contains("Devanagari"));
    }

    @Test
    public void onlyPermissionConfirmedAndHumanVerifiedLessonsEnterRag() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject metadata = AcademicContentStore.metadata("CBSE", "2026-27",
                "Class 7", "Hindi", "Science", "2026-27");

        assertNull(AcademicContentStore.addTeacherLesson(state, metadata,
                "Cell structure", "Living Organisms", "Cell",
                "A cell is the basic structural and functional unit of life.",
                "Teacher", "Original class notes", "", false));

        JSONObject document = AcademicContentStore.addTeacherLesson(state, metadata,
                "Cell structure", "Living Organisms", "Cell",
                "A cell is the basic structural and functional unit of life.",
                "Teacher", "Original class notes", "", true);
        assertNotNull(document);
        assertFalse(document.optBoolean("retrievable", false));

        JSONObject chunk = AcademicContentStore.pendingChunk(document);
        AcademicProofreader.Result result = AcademicContentStore.runProofread(
                state, document.optString("id"), chunk.optString("id"));
        assertNotNull(result);
        assertTrue(result.passed);

        AcademicRagEngine.Filters exact = new AcademicRagEngine.Filters(
                "cbse", "2026-27", "Class 7", "Hindi", "Science");
        assertTrue(AcademicRagEngine.retrieve(state, "What is a cell?", exact, 5).isEmpty());

        assertFalse(AcademicContentStore.approveChunk(state,
                document.optString("id"), chunk.optString("id"),
                "Teacher", false, true));
        assertTrue(AcademicContentStore.approveChunk(state,
                document.optString("id"), chunk.optString("id"),
                "Teacher", true, true));

        List<AcademicRagEngine.Passage> passages =
                AcademicRagEngine.retrieve(state, "What is a cell?", exact, 5);
        assertEquals(1, passages.size());
        assertTrue(passages.get(0).citation().contains("2026-27"));
        assertTrue(AcademicRagEngine.buildGroundedPrompt("What is a cell?", passages)
                .contains("Answer only from the supplied verified source passages."));

        AcademicRagEngine.Filters wrongYear = new AcademicRagEngine.Filters(
                "cbse", "2025-26", "Class 7", "Hindi", "Science");
        assertTrue(AcademicRagEngine.retrieve(state, "What is a cell?", wrongYear, 5).isEmpty());
    }

    @Test
    public void mathLessonShowsHintFirstAndChecksSmallSteps() {
        assertEquals(3, MathMicroLessonEngine.stepCount());
        assertFalse(MathMicroLessonEngine.isCorrect(0, "20"));
        assertTrue(MathMicroLessonEngine.isCorrect(0, "15"));
        assertTrue(MathMicroLessonEngine.step(0).hint.contains("same 5"));
        assertTrue(MathMicroLessonEngine.isCorrect(1, "5"));
        assertTrue(MathMicroLessonEngine.isCorrect(2, "20"));
    }

    @Test
    public void subjectFlowsCoverScienceSocialStudiesAndLanguages() {
        assertTrue(AcademicLearningFlows.forSubject("Science").stages.length >= 5);
        assertTrue(AcademicLearningFlows.forSubject("History").title.contains("timeline"));
        assertTrue(AcademicLearningFlows.forSubject("Hindi").title.contains("Languages"));
        assertTrue(AcademicLearningFlows.forSubject("Accountancy").stages.length >= 4);
    }

    @Test
    public void flashcardsAreFilteredByCurriculumAndUseSpacedReview() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject card = AcademicFlashcardEngine.add(state, "hbse", "Haryana Board (HBSE)",
                "2026-27", "Class 10", "Hindi", "Mathematics",
                "समतुल्य भिन्न क्या होते हैं?", "जिन भिन्नों का मान समान हो।");
        assertNotNull(card);

        assertEquals(1, AcademicFlashcardEngine.matching(state, "hbse", "2026-27",
                "Class 10", "Hindi", "Mathematics").size());
        assertTrue(AcademicFlashcardEngine.matching(state, "cbse", "2026-27",
                "Class 10", "Hindi", "Mathematics").isEmpty());

        long now = 1_800_000_000_000L;
        long next = AcademicFlashcardEngine.review(card, true, now);
        assertEquals(now + 86400000L, next);
        assertTrue(AcademicFlashcardEngine.due(state, "hbse", "2026-27",
                "Class 10", "Hindi", "Mathematics", now).isEmpty());

        long retry = AcademicFlashcardEngine.review(card, false, now);
        assertEquals(now + 600000L, retry);
        assertEquals(1, card.getInt("missCount"));
    }

    @Test
    public void approvingNewAcademicYearArchivesTheSupersededChapter() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject oldMetadata = AcademicContentStore.metadata("CBSE", "2025-26",
                "Class 8", "English", "Science", "2025-26");
        JSONObject oldDocument = AcademicContentStore.addTeacherLesson(state, oldMetadata,
                "Light chapter old edition", "Light", "Reflection",
                "Light can be reflected by a smooth surface.",
                "Teacher", "Approved lesson", "", true);
        JSONObject oldChunk = AcademicContentStore.pendingChunk(oldDocument);
        AcademicContentStore.runProofread(state, oldDocument.optString("id"),
                oldChunk.optString("id"));
        assertTrue(AcademicContentStore.approveChunk(state, oldDocument.optString("id"),
                oldChunk.optString("id"), "Editor", true, true));
        assertEquals("latest", oldDocument.optString("sourceStatus"));

        JSONObject newMetadata = AcademicContentStore.metadata("CBSE", "2026-27",
                "Class 8", "English", "Science", "2026-27");
        JSONObject newDocument = AcademicContentStore.addTeacherLesson(state, newMetadata,
                "Light chapter new edition", "Light", "Reflection",
                "Reflection changes the direction of light at a surface.",
                "Teacher", "Updated approved lesson", "", true);
        JSONObject newChunk = AcademicContentStore.pendingChunk(newDocument);
        AcademicContentStore.runProofread(state, newDocument.optString("id"),
                newChunk.optString("id"));
        assertTrue(AcademicContentStore.approveChunk(state, newDocument.optString("id"),
                newChunk.optString("id"), "Editor", true, true));

        assertEquals("archived", oldDocument.optString("sourceStatus"));
        assertFalse(oldDocument.optBoolean("retrievable", true));
        assertEquals("latest", newDocument.optString("sourceStatus"));
        assertTrue(newDocument.optBoolean("retrievable", false));
    }

    @Test
    public void archivedOrUnverifiedContentCannotBeRetrieved() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject metadata = AcademicContentStore.metadata("HBSE", "2026-27",
                "Class 10", "Hindi", "Mathematics", "2026-27");
        JSONObject document = AcademicContentStore.addTeacherLesson(state, metadata,
                "Fractions", "Fractions and Decimals", "Equivalent fractions",
                "Equivalent fractions represent the same value.",
                "Teacher", "Teacher notes", "", true);
        JSONObject chunk = AcademicContentStore.pendingChunk(document);
        AcademicContentStore.runProofread(state, document.optString("id"), chunk.optString("id"));
        AcademicContentStore.approveChunk(state, document.optString("id"), chunk.optString("id"),
                "Teacher", true, true);

        AcademicRagEngine.Filters filters = new AcademicRagEngine.Filters(
                "hbse", "2026-27", "Class 10", "Hindi", "Mathematics");
        assertEquals(1, AcademicRagEngine.retrieve(state, "equivalent fractions", filters, 5).size());
        assertTrue(AcademicContentStore.archiveDocument(state, document.optString("id")));
        assertTrue(AcademicRagEngine.retrieve(state, "equivalent fractions", filters, 5).isEmpty());
    }
}
