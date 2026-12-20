package com.conceptify.learning;

import org.json.JSONObject;
import org.junit.Test;

import static org.junit.Assert.*;

public final class CodingLearningEngineTest {
    @Test
    public void catalogIncludesProgrammingLanguagesAndTechnicalTracks() {
        assertTrue(CodingCatalog.size() >= 21);
        assertNotNull(CodingCatalog.byId("python"));
        assertNotNull(CodingCatalog.byId("cpp"));
        assertNotNull(CodingCatalog.byId("docker"));
        assertTrue(CodingCatalog.forRoadmap("Frontend Developer").length >= 4);
        assertTrue(CodingCatalog.forRoadmap("Systems Programming").length >= 4);
    }

    @Test
    public void lessonProgressIsIdempotentAndCertificateRequiresAllLessons() throws Exception {
        JSONObject state = new JSONObject();
        assertTrue(CodingLearningEngine.completeLesson(state, "python", 0));
        assertFalse(CodingLearningEngine.completeLesson(state, "python", 0));
        assertNull(CodingLearningEngine.issueCertificate(state, "python", "Python", "Learner", 1000L));
        CodingLearningEngine.completeLesson(state, "python", 1);
        CodingLearningEngine.completeLesson(state, "python", 2);
        assertEquals(3, CodingLearningEngine.completedLessons(state, "python"));
        assertNotNull(CodingLearningEngine.issueCertificate(state, "python", "Python", "Learner", 1000L));
        assertNull(CodingLearningEngine.issueCertificate(state, "python", "Python", "Learner", 2000L));
        assertEquals(1, CodingLearningEngine.certificateCount(state));
    }

    @Test
    public void validatorRequiresExerciseTokenAndBalancedSource() {
        CodingCatalog.Track python = CodingCatalog.byId("python");
        assertTrue(CodingCatalog.validate(python, 0, "print(\"Hello\")"));
        assertFalse(CodingCatalog.validate(python, 0, "print(\"Hello\""));
        assertFalse(CodingCatalog.validate(python, 0, "name = \"Hello\""));
    }
}
