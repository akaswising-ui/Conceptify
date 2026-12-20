package com.conceptify.learning;

import org.json.JSONObject;
import org.junit.Test;

import static org.junit.Assert.*;

public final class CodingLearningEngineTest {
    @Test
    public void catalogIncludesProgrammingLanguagesAndTechnicalTracks() {
        assertEquals(25, CodingCatalog.size());
        assertEquals(6, CodingCatalog.lessonCount());
        assertEquals(150, CodingCatalog.size() * CodingCatalog.lessonCount());
        assertNotNull(CodingCatalog.byId("python"));
        assertNotNull(CodingCatalog.byId("cpp"));
        assertNotNull(CodingCatalog.byId("docker"));
        assertNotNull(CodingCatalog.byId("prompt"));
        assertNotNull(CodingCatalog.byId("git"));
        assertNotNull(CodingCatalog.byId("linux"));
        assertNotNull(CodingCatalog.byId("math"));
        assertNotNull(CodingCatalog.byId("physics"));
        assertTrue(CodingCatalog.forRoadmap("Frontend Developer").length >= 4);
        assertTrue(CodingCatalog.forRoadmap("Systems Programming").length >= 4);
    }

    @Test
    public void lessonProgressIsIdempotentAndCertificateRequiresAllLessons() throws Exception {
        JSONObject state = new JSONObject();
        assertTrue(CodingLearningEngine.completeLesson(state, "python", 0));
        assertFalse(CodingLearningEngine.completeLesson(state, "python", 0));
        assertNull(CodingLearningEngine.issueCertificate(state, "python", "Python", "Learner", 1000L));
        for (int lesson = 1; lesson < CodingCatalog.lessonCount(); lesson++) {
            CodingLearningEngine.completeLesson(state, "python", lesson);
        }
        assertEquals(6, CodingLearningEngine.completedLessons(state, "python"));
        JSONObject certificate = CodingLearningEngine.issueCertificate(
                state, "python", "Python", "Learner", 1000L);
        assertNotNull(certificate);
        assertEquals(6, certificate.getInt("lessonsCompleted"));
        assertNull(CodingLearningEngine.issueCertificate(state, "python", "Python", "Learner", 2000L));
        assertEquals(1, CodingLearningEngine.certificateCount(state));
    }

    @Test
    public void extensionLessonsProvideDebugTestingAndProjectCheckpoints() {
        CodingCatalog.Track python = CodingCatalog.byId("python");
        assertTrue(CodingCatalog.lessonTitle(python, 3).toLowerCase().contains("debug"));
        assertNotNull(CodingCatalog.quickCheck(python, 3));
        assertNotNull(CodingCatalog.quickCheck(python, 4));
        assertNotNull(CodingCatalog.quickCheck(python, 5));
        assertNotNull(CodingCatalog.quickCheck(CodingCatalog.byId("html"), 3));
        assertNotNull(CodingCatalog.quickCheck(CodingCatalog.byId("sql"), 4));
    }

    @Test
    public void rustPreflightRejectsUnboundedPythonSubmissionBeforeProgress() {
        CodingCatalog.Track python = CodingCatalog.byId("python");
        assertEquals(NativeCore.SUBMISSION_VALID,
                CodingCatalog.validationStatus(python, 0, "print(\"Hello\")"));
        assertEquals(NativeCore.SUBMISSION_UNSAFE,
                CodingCatalog.validationStatus(python, 0,
                        "while(True):\\n    print(\"Hello\")"));
        assertFalse(CodingCatalog.validate(python, 0,
                "while(True):\\n    print(\"Hello\")"));
    }

    @Test
    public void validatorRequiresExerciseTokenAndBalancedSource() {
        CodingCatalog.Track python = CodingCatalog.byId("python");
        assertTrue(CodingCatalog.validate(python, 0, "print(\"Hello\")"));
        assertFalse(CodingCatalog.validate(python, 0, "print(\"Hello\""));
        assertFalse(CodingCatalog.validate(python, 0, "name = \"Hello\""));
    }
}
