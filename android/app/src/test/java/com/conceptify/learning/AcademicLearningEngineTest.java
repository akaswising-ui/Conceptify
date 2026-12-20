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
        chunk.put("pageStart", 12);
        chunk.put("pageEnd", 13);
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
        assertTrue(passages.get(0).citation().contains("pp. 12–13"));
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
    public void customBoardRegistryRequiresHttpsAndAddsCurriculumIdentity() throws Exception {
        JSONObject state = new JSONObject();
        assertNull(AcademicSourceRegistry.addBoard(state, "Bihar Board",
                "http://biharboardonline.bihar.gov.in"));
        JSONObject board = AcademicSourceRegistry.addBoard(state, "Bihar Board",
                "https://biharboardonline.bihar.gov.in");
        assertNotNull(board);
        assertEquals("custom_bihar_board", board.getString("id"));
        assertEquals(board.getString("id"),
                AcademicSourceRegistry.boardId(state, "Bihar Board"));
        assertTrue(java.util.Arrays.asList(AcademicSourceRegistry.boardNames(state))
                .contains("Bihar Board"));
        JSONObject metadata = AcademicContentStore.metadata(state, "Bihar Board",
                "2026-27", "Class 10", "Hindi", "Mathematics", "2026-27");
        assertEquals(board.getString("id"), metadata.getString("boardId"));
    }

    @Test
    public void sourceMonitorDetectsValidatorAndFingerprintChanges() {
        assertFalse(AcademicSourceMonitor.hasChanged("\"v1\"", "\"v1\"",
                "Mon, 01 Jan 2026 00:00:00 GMT", "Mon, 01 Jan 2026 00:00:00 GMT",
                "abc", "abc"));
        assertTrue(AcademicSourceMonitor.hasChanged("\"v1\"", "\"v2\"",
                "", "", "abc", "abc"));
        assertTrue(AcademicSourceMonitor.hasChanged("", "",
                "Mon, 01 Jan 2026 00:00:00 GMT", "Tue, 02 Jan 2026 00:00:00 GMT",
                "", ""));
        assertTrue(AcademicSourceMonitor.hasChanged("", "", "", "", "abc", "def"));
    }

    @Test
    public void pdfChunkerPreservesIndicTextAndCapsChunkSize() {
        StringBuilder text = new StringBuilder();
        for (int index = 0; index < 180; index++) {
            text.append("प्रकाश संश्लेषण पौधों में भोजन बनने की प्रक्रिया है। ");
        }
        List<String> chunks = AcademicPdfIngestor.splitText(text.toString(), 300);
        assertTrue(chunks.size() > 1);
        for (String chunk : chunks) {
            assertTrue(chunk.length() <= 300);
            assertFalse(chunk.trim().isEmpty());
        }
        assertTrue(chunks.get(0).startsWith("प्रकाश संश्लेषण"));
        assertTrue(chunks.get(chunks.size() - 1).contains("प्रक्रिया है"));
    }

    @Test
    public void proofreaderFlagsPossibleCanonicalSpellingMismatch() {
        AcademicProofreader.Result result = AcademicProofreader.inspect(
                "Photosintesis is a process in green plants.", "English", "photosynthesis");
        assertFalse(result.passed);
        assertTrue(result.issues[0].contains("canonical spelling"));
    }

    @Test
    public void approvingSameYearNewEditionArchivesOlderEdition() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject oldMetadata = AcademicContentStore.metadata("CBSE", "2026-27",
                "Class 9", "Hindi", "Science", "2026-27 Edition 1");
        JSONObject oldDocument = AcademicContentStore.addTeacherLesson(state, oldMetadata,
                "Matter · Edition 1", "Matter", "States of matter",
                "Matter exists in different physical states.",
                "Teacher", "Original notes", "", true);
        JSONObject oldChunk = AcademicContentStore.pendingChunk(oldDocument);
        AcademicContentStore.runProofread(state, oldDocument.optString("id"),
                oldChunk.optString("id"));
        assertTrue(AcademicContentStore.approveChunk(state, oldDocument.optString("id"),
                oldChunk.optString("id"), "Editor", true, true));

        JSONObject newMetadata = AcademicContentStore.metadata("CBSE", "2026-27",
                "Class 9", "Hindi", "Science", "2026-27 Edition 2");
        JSONObject newDocument = AcademicContentStore.addTeacherLesson(state, newMetadata,
                "Matter · Edition 2", "Matter", "States of matter",
                "Matter can be described by its physical state and properties.",
                "Teacher", "Revised notes", "", true);
        JSONObject newChunk = AcademicContentStore.pendingChunk(newDocument);
        AcademicContentStore.runProofread(state, newDocument.optString("id"),
                newChunk.optString("id"));
        assertTrue(AcademicContentStore.approveChunk(state, newDocument.optString("id"),
                newChunk.optString("id"), "Editor", true, true));

        assertEquals("archived", oldDocument.optString("sourceStatus"));
        assertEquals("latest", newDocument.optString("sourceStatus"));
        assertFalse(oldDocument.optBoolean("retrievable", true));
    }

    @Test
    public void approvedMicroLessonCanCarryOneCurriculumSpecificQuiz() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject metadata = AcademicContentStore.metadata("HBSE", "2026-27",
                "Class 8", "Hindi", "Science", "2026-27");
        JSONObject document = AcademicContentStore.addTeacherLesson(state, metadata,
                "Plant nutrition", "Nutrition", "Photosynthesis",
                "Green plants make food using light energy.",
                "Teacher", "Teacher notes", "", true, "photosynthesis, chlorophyll");
        JSONObject chunk = AcademicContentStore.pendingChunk(document);
        assertTrue(AcademicContentStore.attachQuiz(state, document.optString("id"),
                chunk.optString("id"), "Which pigment absorbs light?",
                new String[]{"Chlorophyll", "Haemoglobin", "Melanin", "Keratin"},
                0, "Chlorophyll is the green pigment involved in absorbing light energy."));
        assertFalse(AcademicContentStore.quizCompleted(state, chunk.optString("id")));
        assertTrue(AcademicContentStore.markQuizCompleted(state, chunk.optString("id")));
        assertFalse(AcademicContentStore.markQuizCompleted(state, chunk.optString("id")));
        assertTrue(AcademicContentStore.quizCompleted(state, chunk.optString("id")));
        assertFalse(AcademicContentStore.attachQuiz(state, document.optString("id"),
                chunk.optString("id"), "Incomplete question", new String[]{"A", "", "C", "D"},
                0, ""));
    }

    @Test
    public void difficultyMetadataFlowsIntoApprovedRagPassagesAndPrompt() throws Exception {
        JSONObject state = new JSONObject();
        JSONObject metadata = AcademicContentStore.metadata("CBSE", "2026-27",
                "Class 10", "Hindi", "Mathematics", "2026-27");
        metadata.put("difficulty", "Board Exam Level");
        JSONObject document = AcademicContentStore.addTeacherLesson(state, metadata,
                "Linear equations", "Algebra", "Solve for x",
                "First isolate the variable, then verify by substitution.",
                "Teacher", "Approved notes", "", true);
        JSONObject chunk = AcademicContentStore.pendingChunk(document);
        AcademicContentStore.runProofread(state, document.optString("id"), chunk.optString("id"));
        assertTrue(AcademicContentStore.approveChunk(state, document.optString("id"),
                chunk.optString("id"), "Editor", true, true));

        AcademicRagEngine.Filters filters = new AcademicRagEngine.Filters(
                "cbse", "2026-27", "Class 10", "Hindi", "Mathematics");
        List<AcademicRagEngine.Passage> passages =
                AcademicRagEngine.retrieve(state, "linear equations variable", filters, 5);
        assertEquals(1, passages.size());
        assertEquals("Board Exam Level", passages.get(0).difficulty);
        assertTrue(passages.get(0).citation().contains("Board Exam Level"));
        assertTrue(AcademicRagEngine.buildGroundedPrompt("Solve this equation", passages)
                .contains("Difficulty: Board Exam Level"));
    }

    @Test
    public void groundedTutorPromptDefinesHintFirstAndSubjectSpecificRules() {
        String prompt = AcademicRagEngine.buildGroundedPrompt("Explain a concept",
                java.util.Collections.emptyList());
        assertTrue(prompt.contains("Do not use model memory"));
        assertTrue(prompt.contains("hint before revealing"));
        assertTrue(prompt.contains("real-life example"));
        assertTrue(prompt.contains("chronology"));
        assertTrue(prompt.contains("zero spelling errors"));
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
