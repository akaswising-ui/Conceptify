package com.conceptify.learning;

import org.json.JSONObject;
import org.junit.Test;
import static org.junit.Assert.*;

public final class LanguageLearningEngineTest {
    @Test
    public void catalogContainsEveryRequestedLanguage() {
        assertEquals(39, LanguageCatalog.size());
        assertEquals("Arabic", LanguageCatalog.at(0).name);
        assertEquals("Zulu (isiZulu)", LanguageCatalog.at(38).name);
    }

    @Test
    public void vocabularyCardsAreScopedByLanguageAndUnit() throws Exception {
        JSONObject state = new JSONObject();
        String unit = LanguageCatalog.unitId("zh", 0, 0);
        assertEquals(0, LanguageLearningEngine.count(state, "zh", unit));
        assertEquals(0, LanguageLearningEngine.addCard(state, "zh", "Chinese (Mandarin)",
                unit, "First conversations", "hello", "你好", "nǐ hǎo"));
        assertEquals(1, LanguageLearningEngine.count(state, "zh", unit));
        assertEquals(0, LanguageLearningEngine.count(state, "ar", unit));
    }

    @Test
    public void chineseAndJapaneseVocabularyMustUseTheirCharacterScripts() throws Exception {
        JSONObject state = new JSONObject();
        String chineseUnit = LanguageCatalog.unitId("zh", 0, 0);
        String japaneseUnit = LanguageCatalog.unitId("ja", 0, 0);
        assertEquals(-1, LanguageLearningEngine.addCard(state, "zh", "Chinese (Mandarin)",
                chineseUnit, "First conversations", "hello", "hello", "həˈloʊ"));
        assertEquals(-1, LanguageLearningEngine.addCard(state, "ja", "Japanese",
                japaneseUnit, "First conversations", "hello", "hello", "hello"));
        assertEquals(0, LanguageLearningEngine.addCard(state, "ja", "Japanese",
                japaneseUnit, "First conversations", "hello", "こんにちは", "konnichiwa"));
        assertEquals(1, LanguageLearningEngine.count(state, "ja", japaneseUnit));
    }

    @Test
    public void failedRecallIsScheduledSoonAndSuccessfulRecallBuildsInterval() throws Exception {
        JSONObject state = new JSONObject();
        String unit = LanguageCatalog.unitId("es", 0, 0);
        LanguageLearningEngine.addCard(state, "es", "Spanish", unit,
                "First conversations", "hello", "hola", "");
        JSONObject card = LanguageLearningEngine.cards(state).getJSONObject(0);
        long now = 1_800_000_000_000L;
        LanguageLearningEngine.updateReview(card, false, now);
        assertEquals(now + 600_000L, card.getLong("nextReviewAt"));
        assertEquals(0, card.getInt("repetitions"));
        LanguageLearningEngine.updateReview(card, true, now);
        assertEquals(1, card.getInt("repetitions"));
        assertTrue(card.getLong("nextReviewAt") > now);
    }
}
