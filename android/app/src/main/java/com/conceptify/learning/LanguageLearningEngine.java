package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

final class LanguageLearningEngine {
    private static final String CARDS_KEY = "languageCards";

    private LanguageLearningEngine() { }

    static JSONArray cards(JSONObject state) {
        JSONArray cards = state.optJSONArray(CARDS_KEY);
        if (cards == null) {
            cards = new JSONArray();
            try { state.put(CARDS_KEY, cards); } catch (JSONException ignored) { }
        }
        return cards;
    }

    static int addCard(JSONObject state, String languageCode, String languageName,
                       String unitId, String unitTitle, String meaning, String expression,
                       String pronunciation) {
        if (meaning == null || meaning.trim().isEmpty()
                || expression == null || expression.trim().isEmpty()
                || !NativeCore.validateVocabularyEntry(languageCode, expression,
                pronunciation == null ? "" : pronunciation, meaning)) return -1;
        JSONArray list = cards(state);
        JSONObject card = new JSONObject();
        try {
            card.put("id", languageCode + "-" + System.currentTimeMillis() + "-" + list.length());
            card.put("languageCode", languageCode);
            card.put("languageName", languageName);
            card.put("unitId", unitId);
            card.put("unitTitle", unitTitle);
            card.put("front", meaning.trim());
            card.put("back", expression.trim());
            card.put("pronunciation", pronunciation == null ? "" : pronunciation.trim());
            card.put("repetitions", 0);
            card.put("intervalDays", 0);
            card.put("easeFactor", 2.5d);
            card.put("nextReviewAt", 0L);
            card.put("correctCount", 0);
            card.put("incorrectCount", 0);
            list.put(card);
            return list.length() - 1;
        } catch (JSONException invalid) {
            return -1;
        }
    }

    static List<JSONObject> searchCards(JSONObject state, String languageCode,
                                         String query, int limit) {
        JSONArray list = cards(state);
        List<JSONObject> candidates = new ArrayList<>();
        List<String> searchable = new ArrayList<>();
        for (int index = list.length() - 1; index >= 0; index--) {
            JSONObject card = list.optJSONObject(index);
            if (!matches(card, languageCode, null)) continue;
            candidates.add(card);
            searchable.add(card.optString("back", "") + "\t"
                    + card.optString("pronunciation", "") + "\t"
                    + card.optString("front", ""));
        }
        int[] indexes = NativeCore.searchVocabulary(
                searchable.toArray(new String[0]), query, limit);
        List<JSONObject> result = new ArrayList<>();
        for (int index : indexes) {
            if (index >= 0 && index < candidates.size()) result.add(candidates.get(index));
        }
        return result;
    }

    static int count(JSONObject state, String languageCode, String unitId) {
        JSONArray list = cards(state);
        int count = 0;
        for (int index = 0; index < list.length(); index++) {
            JSONObject card = list.optJSONObject(index);
            if (matches(card, languageCode, unitId)) count++;
        }
        return count;
    }

    static int dueCount(JSONObject state, String languageCode, String unitId, long now) {
        JSONArray list = cards(state);
        int count = 0;
        for (int index = 0; index < list.length(); index++) {
            JSONObject card = list.optJSONObject(index);
            if (matches(card, languageCode, unitId) && isDue(card, now)) count++;
        }
        return count;
    }

    static boolean isDue(JSONObject card, long now) {
        return card != null && card.optLong("nextReviewAt", 0L) <= now;
    }

    static boolean matches(JSONObject card, String languageCode, String unitId) {
        if (card == null || !languageCode.equals(card.optString("languageCode", ""))) return false;
        return unitId == null || unitId.equals(card.optString("unitId", ""));
    }

    static int score160(JSONObject state, String languageCode) {
        JSONArray list = cards(state);
        int learned = 0;
        int mastered = 0;
        for (int index = 0; index < list.length(); index++) {
            JSONObject card = list.optJSONObject(index);
            if (matches(card, languageCode, null)) {
                if (card.optInt("correctCount", 0) > 0) learned++;
                if (card.optInt("intervalDays", 0) >= 7) mastered++;
            }
        }
        return Math.min(160, learned * 2 + mastered * 2);
    }

    static int updateReview(JSONObject card, boolean correct, long now) {
        if (card == null) return 1;
        int repetitions = Math.max(0, card.optInt("repetitions", 0));
        int interval = Math.max(0, card.optInt("intervalDays", 0));
        double ease = Math.max(1.3d, Math.min(2.5d, card.optDouble("easeFactor", 2.5d)));
        try {
            if (correct) {
                double delta = 0.1d - (5 - 5) * (0.08d + (5 - 5) * 0.02d);
                ease = Math.max(1.3d, Math.min(2.5d, ease + delta));
                interval = NativeCore.srsInterval(repetitions, interval, 5, (float) ease);
                repetitions++;
                card.put("correctCount", Math.max(0, card.optInt("correctCount", 0)) + 1);
                card.put("nextReviewAt", now + interval * 86400000L);
            } else {
                double delta = 0.1d - (5 - 0) * (0.08d + (5 - 0) * 0.02d);
                ease = Math.max(1.3d, Math.min(2.5d, ease + delta));
                interval = 0;
                repetitions = 0;
                card.put("incorrectCount", Math.max(0, card.optInt("incorrectCount", 0)) + 1);
                card.put("nextReviewAt", now + 10L * 60L * 1000L);
            }
            card.put("easeFactor", ease);
            card.put("intervalDays", interval);
            card.put("repetitions", repetitions);
            card.put("lastReviewedAt", now);
        } catch (JSONException ignored) { }
        return interval;
    }

    static String recommendation(JSONObject state, String languageCode, long now) {
        int due = dueCount(state, languageCode, null, now);
        if (due > 0) return "You have " + due + " word card" + (due == 1 ? "" : "s")
                + " due. Review them before adding more new material.";
        int total = count(state, languageCode, null);
        if (total == 0) return "Add a few words or phrases from a trusted course or textbook. The review system will schedule them automatically.";
        return "Your current cards are ahead of schedule. Add a small set from the next unit, then revisit them when they become due.";
    }
}
