package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.net.URI;
import java.util.Locale;

final class AcademicSourceRegistry {
    private static final String BOARDS_KEY = "academicCustomBoards";
    private static final int MAX_CUSTOM_BOARDS = 100;

    private AcademicSourceRegistry() { }

    static JSONArray boards(JSONObject state) {
        JSONArray result = state.optJSONArray(BOARDS_KEY);
        if (result == null) {
            result = new JSONArray();
            try { state.put(BOARDS_KEY, result); } catch (JSONException ignored) { }
        }
        return result;
    }

    static JSONObject addBoard(JSONObject state, String name, String officialUrl) {
        String cleanName = name == null ? "" : name.trim();
        String cleanUrl = officialUrl == null ? "" : officialUrl.trim();
        if (cleanName.length() < 2 || cleanName.length() > 80
                || !isSecureHttpUrl(cleanUrl) || cleanName.equalsIgnoreCase("Other State Board")) {
            return null;
        }
        for (String builtIn : AcademicSourceCatalog.boardNames()) {
            if (builtIn.equalsIgnoreCase(cleanName)) return null;
        }
        JSONArray list = boards(state);
        if (list.length() >= MAX_CUSTOM_BOARDS || findByName(state, cleanName) != null) return null;

        String baseId = "custom_" + slug(cleanName);
        String id = baseId;
        int suffix = 2;
        while (findById(state, id) != null) id = baseId + "_" + suffix++;
        JSONObject board = new JSONObject();
        try {
            board.put("id", id);
            board.put("name", cleanName);
            board.put("shortName", cleanName);
            board.put("officialUrl", cleanUrl);
            board.put("createdAt", System.currentTimeMillis());
            board.put("lastCheckedAt", 0L);
            list.put(board);
            return board;
        } catch (JSONException invalid) {
            return null;
        }
    }

    static String[] boardNames(JSONObject state) {
        String[] builtIn = AcademicSourceCatalog.boardNames();
        JSONArray custom = boards(state);
        String[] names = new String[builtIn.length + custom.length()];
        System.arraycopy(builtIn, 0, names, 0, builtIn.length);
        int output = builtIn.length;
        for (int index = 0; index < custom.length(); index++) {
            JSONObject board = custom.optJSONObject(index);
            if (board != null) names[output++] = board.optString("name", "Custom Board");
        }
        if (output == names.length) return names;
        String[] trimmed = new String[output];
        System.arraycopy(names, 0, trimmed, 0, output);
        return trimmed;
    }

    static String boardId(JSONObject state, String boardName) {
        String builtIn = AcademicSourceCatalog.boardId(boardName);
        if (!"other".equals(builtIn)) return builtIn;
        JSONObject custom = findByName(state, boardName);
        return custom == null ? "other" : custom.optString("id", "other");
    }

    static JSONObject findByName(JSONObject state, String name) {
        if (name == null) return null;
        JSONArray list = boards(state);
        for (int index = 0; index < list.length(); index++) {
            JSONObject item = list.optJSONObject(index);
            if (item != null && name.trim().equalsIgnoreCase(item.optString("name", ""))) return item;
        }
        return null;
    }

    static JSONObject findById(JSONObject state, String id) {
        if (id == null) return null;
        JSONArray list = boards(state);
        for (int index = 0; index < list.length(); index++) {
            JSONObject item = list.optJSONObject(index);
            if (item != null && id.equals(item.optString("id", ""))) return item;
        }
        return null;
    }

    static boolean isSecureHttpUrl(String value) {
        try {
            URI uri = URI.create(value);
            return "https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null && !uri.getHost().trim().isEmpty()
                    && uri.getUserInfo() == null && uri.getFragment() == null
                    && uri.toString().length() <= 1000;
        } catch (RuntimeException invalid) {
            return false;
        }
    }

    private static String slug(String value) {
        String slug = value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        if (slug.isEmpty()) slug = Integer.toHexString(value.hashCode());
        return slug.length() > 48 ? slug.substring(0, 48) : slug;
    }
}
