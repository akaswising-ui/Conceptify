package com.conceptify.learning;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

final class AcademicSourceMonitor {
    static final class Result {
        final boolean reachable;
        final boolean firstCheck;
        final boolean possibleUpdate;
        final int httpStatus;
        final String message;
        final String etag;
        final String lastModified;
        final String fingerprint;
        final long checkedAt;

        Result(boolean reachable, boolean firstCheck, boolean possibleUpdate,
               int httpStatus, String message, String etag,
               String lastModified, String fingerprint, long checkedAt) {
            this.reachable = reachable;
            this.firstCheck = firstCheck;
            this.possibleUpdate = possibleUpdate;
            this.httpStatus = httpStatus;
            this.message = message;
            this.etag = etag;
            this.lastModified = lastModified;
            this.fingerprint = fingerprint;
            this.checkedAt = checkedAt;
        }
    }

    private static final String CHECKS_KEY = "academicSourceChecks";
    private static final int MAX_FINGERPRINT_BYTES = 262144;
    private static final int CONNECT_TIMEOUT_MS = 6000;
    private static final int READ_TIMEOUT_MS = 8000;

    private AcademicSourceMonitor() { }

    static Result check(JSONObject state, String sourceId, String title, String url) {
        long now = System.currentTimeMillis();
        JSONObject previous = checks(state).optJSONObject(sourceId);
        String previousEtag = previous == null ? "" : previous.optString("etag", "");
        String previousModified = previous == null ? "" : previous.optString("lastModified", "");
        String previousFingerprint = previous == null ? "" : previous.optString("fingerprint", "");
        HttpURLConnection connection = null;
        try {
            if (!AcademicSourceRegistry.isSecureHttpUrl(url)) {
                return store(state, sourceId, url, new Result(false, previous == null, false,
                        0, "Only a valid HTTPS official source URL can be checked.",
                        "", "", "", now));
            }
            connection = (HttpURLConnection) new URL(url).openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            connection.setUseCaches(false);
            connection.setInstanceFollowRedirects(true);
            connection.setRequestProperty("User-Agent", "Conceptify-AcademicSourceMonitor/1.0");
            connection.setRequestProperty("Accept", "text/html,application/xhtml+xml,application/pdf,*/*");
            if (!previousEtag.isEmpty()) connection.setRequestProperty("If-None-Match", previousEtag);
            if (!previousModified.isEmpty()) {
                connection.setRequestProperty("If-Modified-Since", previousModified);
            }

            int code = connection.getResponseCode();
            String responseUrl = connection.getURL().toString();
            if (!AcademicSourceRegistry.isSecureHttpUrl(responseUrl)) {
                return store(state, sourceId, url, new Result(false, previous == null, false,
                        code, "The source redirected outside HTTPS; it was not accepted.",
                        "", "", "", now));
            }
            if (code == HttpURLConnection.HTTP_NOT_MODIFIED) {
                return store(state, sourceId, url, new Result(true, previous == null, false,
                        code, "The official portal returned not-modified. Its recorded baseline is unchanged.",
                        previousEtag, previousModified, previousFingerprint, now));
            }
            if (code < 200 || code >= 400) {
                return store(state, sourceId, url, new Result(false, previous == null, false,
                        code, "The portal did not return a successful page. Check the official link manually.",
                        connection.getHeaderField("ETag"),
                        connection.getHeaderField("Last-Modified"), "", now));
            }

            String etag = safe(connection.getHeaderField("ETag"));
            String modified = safe(connection.getHeaderField("Last-Modified"));
            String fingerprint = fingerprint(connection.getInputStream());
            boolean first = previous == null || (previousEtag.isEmpty()
                    && previousModified.isEmpty() && previousFingerprint.isEmpty());
            boolean changed = !first && hasChanged(previousEtag, etag,
                    previousModified, modified, previousFingerprint, fingerprint);
            String message = changed
                    ? "The portal metadata or page content changed. Review the official syllabus manually before registering a new edition."
                    : first
                    ? "First check completed. A baseline has been saved for future comparisons."
                    : "The portal is reachable. No change signal was detected since the previous check.";
            return store(state, sourceId, url, new Result(true, first, changed, code,
                    message, etag, modified, fingerprint, now));
        } catch (Exception unavailable) {
            return store(state, sourceId, url, new Result(false, previous == null, false,
                    connection == null ? 0 : safeStatus(connection),
                    "Could not check this portal: " + safeError(unavailable),
                    previousEtag, previousModified, previousFingerprint, now));
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    static boolean shouldCheck(JSONObject state, String sourceId, long now) {
        JSONObject previous = checks(state).optJSONObject(sourceId);
        if (previous == null) return true;
        long checked = previous.optLong("checkedAt", 0L);
        return checked <= 0L || now - checked >= 24L * 60L * 60L * 1000L;
    }

    static JSONObject status(JSONObject state, String sourceId) {
        return checks(state).optJSONObject(sourceId);
    }

    static boolean hasChanged(String oldEtag, String newEtag,
                              String oldModified, String newModified,
                              String oldFingerprint, String newFingerprint) {
        if (!oldEtag.isEmpty() && !newEtag.isEmpty() && !oldEtag.equals(newEtag)) return true;
        if (!oldModified.isEmpty() && !newModified.isEmpty()
                && !oldModified.equals(newModified)) return true;
        return !oldFingerprint.isEmpty() && !newFingerprint.isEmpty()
                && !oldFingerprint.equals(newFingerprint);
    }

    private static Result store(JSONObject state, String sourceId, String url, Result result) {
        JSONObject item = new JSONObject();
        try {
            item.put("sourceId", sourceId);
            item.put("url", url);
            item.put("checkedAt", result.checkedAt);
            item.put("reachable", result.reachable);
            item.put("firstCheck", result.firstCheck);
            item.put("possibleUpdate", result.possibleUpdate);
            item.put("httpStatus", result.httpStatus);
            item.put("message", result.message);
            item.put("etag", result.etag);
            item.put("lastModified", result.lastModified);
            item.put("fingerprint", result.fingerprint);
            checks(state).put(sourceId, item);
        } catch (JSONException ignored) { }
        return result;
    }

    private static JSONObject checks(JSONObject state) {
        JSONObject value = state.optJSONObject(CHECKS_KEY);
        if (value == null) {
            value = new JSONObject();
            try { state.put(CHECKS_KEY, value); } catch (JSONException ignored) { }
        }
        return value;
    }

    private static String fingerprint(InputStream input) throws Exception {
        try (InputStream stream = input) {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[8192];
            int remaining = MAX_FINGERPRINT_BYTES;
            while (remaining > 0) {
                int read = stream.read(buffer, 0, Math.min(buffer.length, remaining));
                if (read == -1) break;
                digest.update(buffer, 0, read);
                remaining -= read;
            }
            StringBuilder result = new StringBuilder();
            for (byte value : digest.digest()) {
                result.append(String.format(java.util.Locale.ROOT, "%02x", value & 0xff));
            }
            return result.toString();
        }
    }

    private static int safeStatus(HttpURLConnection connection) {
        try { return connection.getResponseCode(); }
        catch (Exception ignored) { return 0; }
    }

    private static String safe(String value) { return value == null ? "" : value.trim(); }

    private static String safeError(Exception error) {
        String message = error.getMessage();
        return message == null || message.trim().isEmpty()
                ? error.getClass().getSimpleName() : message.trim();
    }
}
