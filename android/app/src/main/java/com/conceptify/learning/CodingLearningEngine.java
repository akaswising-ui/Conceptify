package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

final class CodingLearningEngine {
    private static final String PROGRESS_KEY = "codingProgress";
    private static final String CERTIFICATES_KEY = "codingCertificates";

    private CodingLearningEngine() { }

    static JSONObject progress(JSONObject state) {
        JSONObject value = state.optJSONObject(PROGRESS_KEY);
        if (value == null) {
            value = new JSONObject();
            try { state.put(PROGRESS_KEY, value); } catch (JSONException ignored) { }
        }
        return value;
    }

    static JSONArray certificates(JSONObject state) {
        JSONArray value = state.optJSONArray(CERTIFICATES_KEY);
        if (value == null) {
            value = new JSONArray();
            try { state.put(CERTIFICATES_KEY, value); } catch (JSONException ignored) { }
        }
        return value;
    }

    static String lessonKey(String trackId, int lesson) {
        return trackId + "_lesson_" + Math.max(0, Math.min(lesson, CodingCatalog.lessonCount() - 1));
    }

    static boolean isLessonComplete(JSONObject state, String trackId, int lesson) {
        return progress(state).optBoolean(lessonKey(trackId, lesson), false);
    }

    static int completedLessons(JSONObject state, String trackId) {
        int count = 0;
        for (int lesson = 0; lesson < CodingCatalog.lessonCount(); lesson++) {
            if (isLessonComplete(state, trackId, lesson)) count++;
        }
        return count;
    }

    static boolean completeLesson(JSONObject state, String trackId, int lesson) {
        JSONObject values = progress(state);
        String key = lessonKey(trackId, lesson);
        if (values.optBoolean(key, false)) return false;
        try { values.put(key, true); } catch (JSONException ignored) { }
        return true;
    }

    static boolean hasCertificate(JSONObject state, String trackId) {
        JSONArray list = certificates(state);
        for (int index = 0; index < list.length(); index++) {
            JSONObject item = list.optJSONObject(index);
            if (item != null && trackId.equals(item.optString("trackId", ""))) return true;
        }
        return false;
    }

    static JSONObject issueCertificate(JSONObject state, String trackId, String trackName,
                                       String learnerName, long issuedAt) {
        if (hasCertificate(state, trackId) || completedLessons(state, trackId) < CodingCatalog.lessonCount()) return null;
        JSONObject certificate = new JSONObject();
        try {
            String suffix = Long.toString(Math.abs((trackId + issuedAt).hashCode()), 36).toUpperCase(java.util.Locale.ROOT);
            certificate.put("id", "CFY-" + suffix);
            certificate.put("trackId", trackId);
            certificate.put("trackName", trackName);
            certificate.put("learnerName", learnerName);
            certificate.put("issuedAt", issuedAt);
            certificate.put("lessonsCompleted", CodingCatalog.lessonCount());
            certificates(state).put(certificate);
            return certificate;
        } catch (JSONException ignored) {
            return null;
        }
    }

    static int certificateCount(JSONObject state) {
        return certificates(state).length();
    }
}
