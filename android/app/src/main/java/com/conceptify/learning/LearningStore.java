package com.conceptify.learning;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public final class LearningStore {
    private static final String PREFS = "conceptify_native_state";
    private static final String STATE = "state_v1";

    private LearningStore() { }

    public static synchronized JSONObject load(Context context) {
        String saved = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(STATE, "");
        JSONObject state;
        try { state = saved == null || saved.isEmpty() ? new JSONObject() : new JSONObject(saved); }
        catch (JSONException invalid) { state = new JSONObject(); }
        putDefault(state, "name", "Learner");
        putDefault(state, "language", "English");
        putDefault(state, "board", "CBSE");
        putDefault(state, "schoolClass", "Class 7");
        putDefault(state, "goalMinutes", 20);
        putDefault(state, "xp", 0);
        putDefault(state, "streak", 0);
        putDefault(state, "lastStudyDate", "");
        putDefault(state, "dailySeconds", 0);
        putDefault(state, "dailyDate", LearningEngine.todayKey());
        if (!LearningEngine.todayKey().equals(state.optString("dailyDate", ""))) {
            try {
                state.put("dailyDate", LearningEngine.todayKey());
                state.put("dailySeconds", 0);
            } catch (JSONException ignored) { }
        }
        putDefault(state, "hearts", 5);
        putDefault(state, "correctAnswers", 0);
        putDefault(state, "incorrectAnswers", 0);
        putDefault(state, "quizCorrect", 0);
        putDefault(state, "quizIncorrect", 0);
        putDefault(state, "activityCount", 0);
        putDefault(state, "completedCourses", new JSONArray());
        putDefault(state, "chat", new JSONArray());
        putDefault(state, "activityLog", new JSONArray());
        return state;
    }

    private static void putDefault(JSONObject state, String key, Object value) {
        if (!state.has(key) || state.isNull(key)) {
            try { state.put(key, value); } catch (JSONException ignored) { }
        }
    }

    public static synchronized void save(Context context, JSONObject state) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(STATE, state == null ? "{}" : state.toString()).apply();
    }

    public static synchronized boolean completeCourse(JSONObject state, String courseId) {
        JSONArray completed = state.optJSONArray("completedCourses");
        if (completed == null) completed = new JSONArray();
        for (int index = 0; index < completed.length(); index++) {
            if (courseId.equals(completed.optString(index))) return false;
        }
        completed.put(courseId);
        try { state.put("completedCourses", completed); } catch (JSONException ignored) { }
        return true;
    }

    public static synchronized void recordAnswer(JSONObject state, boolean correct) {
        String counter = correct ? "correctAnswers" : "incorrectAnswers";
        String quizCounter = correct ? "quizCorrect" : "quizIncorrect";
        try {
            state.put(counter, Math.max(0, state.optInt(counter, 0)) + 1);
            state.put(quizCounter, Math.max(0, state.optInt(quizCounter, 0)) + 1);
            if (!correct) state.put("hearts", Math.max(0, state.optInt("hearts", 5) - 1));
        } catch (JSONException ignored) { }
    }

    public static synchronized void recordStudy(Context context, JSONObject state, long elapsedSeconds, int xp) {
        recordStudy(context, state, elapsedSeconds, xp, "Learning session", "Practice");
    }

    public static synchronized void recordStudy(Context context, JSONObject state, long elapsedSeconds,
                                                 int xp, String title, String subject) {
        String today = LearningEngine.todayKey();
        String previousDate = state.optString("lastStudyDate", "");
        int previousStreak = state.optInt("streak", 0);
        int currentDaily = state.optString("dailyDate", "").equals(today)
                ? Math.max(0, state.optInt("dailySeconds", 0)) : 0;
        long safeSeconds = Math.max(0L, Math.min(86400L, elapsedSeconds));
        try {
            state.put("xp", Math.max(0, state.optInt("xp", 0)) + Math.max(0, xp));
            state.put("dailySeconds", (int) Math.min(86400L, currentDaily + safeSeconds));
            state.put("dailyDate", today);
            state.put("streak", LearningEngine.nextStreak(previousDate, previousStreak, today));
            state.put("lastStudyDate", today);
            state.put("activityCount", Math.max(0, state.optInt("activityCount", 0)) + 1);
            JSONArray log = state.optJSONArray("activityLog");
            if (log == null) log = new JSONArray();
            JSONObject item = new JSONObject();
            item.put("date", today);
            item.put("seconds", safeSeconds);
            item.put("xp", Math.max(0, xp));
            item.put("title", title == null || title.trim().isEmpty() ? "Learning session" : title.trim());
            item.put("subject", subject == null || subject.trim().isEmpty() ? "Practice" : subject.trim());
            item.put("completedAt", System.currentTimeMillis());
            log.put(item);
            while (log.length() > 100) log.remove(0);
            state.put("activityLog", log);
        } catch (JSONException ignored) { }
        save(context, state);
    }
}
