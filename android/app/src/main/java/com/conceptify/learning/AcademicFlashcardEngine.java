package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

final class AcademicFlashcardEngine {
    private static final String KEY = "academicFlashcards";
    private static final long DAY_MS = 86400000L;

    private AcademicFlashcardEngine() { }

    static JSONArray cards(JSONObject state) {
        JSONArray value = state.optJSONArray(KEY);
        if (value == null) {
            value = new JSONArray();
            try { state.put(KEY, value); } catch (JSONException ignored) { }
        }
        return value;
    }

    static JSONObject add(JSONObject state, String boardId, String board,
                           String year, String schoolClass, String medium,
                           String subject, String front, String back) {
        if (front == null || front.trim().isEmpty()
                || back == null || back.trim().isEmpty()) return null;
        JSONArray list = cards(state);
        if (list.length() >= 500) return null;
        JSONObject card = new JSONObject();
        try {
            long now = System.currentTimeMillis();
            card.put("id", "study-card-" + Long.toHexString(now) + "-" + list.length());
            card.put("boardId", boardId);
            card.put("board", board);
            card.put("academicYear", year);
            card.put("schoolClass", schoolClass);
            card.put("medium", medium);
            card.put("subject", subject);
            card.put("front", front.trim());
            card.put("back", back.trim());
            card.put("createdAt", now);
            card.put("nextReviewAt", 0L);
            card.put("repetitions", 0);
            card.put("knownCount", 0);
            card.put("missCount", 0);
            card.put("intervalDays", 0);
            list.put(card);
            return card;
        } catch (JSONException invalid) {
            return null;
        }
    }

    static List<JSONObject> matching(JSONObject state, String boardId, String year,
                                     String schoolClass, String medium, String subject) {
        List<JSONObject> result = new ArrayList<>();
        JSONArray list = cards(state);
        for (int index = 0; index < list.length(); index++) {
            JSONObject card = list.optJSONObject(index);
            if (card != null && matches(card, boardId, year, schoolClass, medium, subject)) {
                result.add(card);
            }
        }
        return result;
    }

    static List<JSONObject> due(JSONObject state, String boardId, String year,
                                String schoolClass, String medium, String subject, long now) {
        List<JSONObject> result = new ArrayList<>();
        for (JSONObject card : matching(state, boardId, year, schoolClass, medium, subject)) {
            if (card.optLong("nextReviewAt", 0L) <= now) result.add(card);
        }
        return result;
    }

    static boolean matches(JSONObject card, String boardId, String year,
                            String schoolClass, String medium, String subject) {
        return match(boardId, card.optString("boardId", ""))
                && match(year, card.optString("academicYear", ""))
                && match(schoolClass, card.optString("schoolClass", ""))
                && match(medium, card.optString("medium", ""))
                && match(subject, card.optString("subject", ""));
    }

    static long review(JSONObject card, boolean known, long now) {
        if (card == null) return 0L;
        int repetitions = Math.max(0, card.optInt("repetitions", 0));
        int interval;
        if (!known) {
            repetitions = 0;
            interval = 0;
        } else {
            interval = repetitions == 0 ? 1
                    : repetitions == 1 ? 3
                    : repetitions == 2 ? 7
                    : repetitions == 3 ? 14 : 30;
            repetitions++;
        }
        long next = known ? now + interval * DAY_MS : now + 10L * 60L * 1000L;
        try {
            card.put("repetitions", repetitions);
            card.put("intervalDays", interval);
            card.put("nextReviewAt", next);
            card.put("lastReviewedAt", now);
            card.put(known ? "knownCount" : "missCount",
                    Math.max(0, card.optInt(known ? "knownCount" : "missCount", 0)) + 1);
        } catch (JSONException ignored) { }
        return next;
    }

    private static boolean match(String expected, String actual) {
        return expected == null || expected.isEmpty() || "All".equals(expected)
                || expected.equals(actual);
    }
}
