package com.conceptify.learning;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.security.MessageDigest;

final class AcademicContentStore {
    private static final String DOCUMENTS_KEY = "academicDocuments";
    private static final int MAX_LESSON_CHARACTERS = 24000;
    private static final int MAX_DOCUMENTS = 150;

    private AcademicContentStore() { }

    static JSONArray documents(JSONObject state) {
        JSONArray result = state.optJSONArray(DOCUMENTS_KEY);
        if (result == null) {
            result = new JSONArray();
            try { state.put(DOCUMENTS_KEY, result); } catch (JSONException ignored) { }
        }
        return result;
    }

    static JSONObject documentAt(JSONObject state, int index) {
        return documents(state).optJSONObject(index);
    }

    static JSONObject findDocument(JSONObject state, String documentId) {
        JSONArray list = documents(state);
        for (int index = 0; index < list.length(); index++) {
            JSONObject item = list.optJSONObject(index);
            if (item != null && documentId.equals(item.optString("id", ""))) return item;
        }
        return null;
    }

    static JSONObject registerPdf(Context context, JSONObject state, JSONObject metadata, Uri uri) {
        if (metadata == null || uri == null) return null;
        String mime = context.getContentResolver().getType(uri);
        String displayName = displayName(context, uri);
        if ((mime == null || !mime.toLowerCase(java.util.Locale.ROOT).contains("pdf"))
                && (displayName == null || !displayName.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf"))) {
            return null;
        }

        if (documents(state).length() >= MAX_DOCUMENTS) return null;
        String checksum = sha256(context.getContentResolver(), uri);
        String title = metadata.optString("bookTitle",
                displayName == null ? "Imported PDF" : displayName);
        JSONObject document = newDocument(metadata, title,
                "official-pdf-reference", "external_link_only");
        try {
            document.put("contentUri", uri.toString());
            document.put("chapter", metadata.optString("chapter", ""));
            document.put("sourceId", metadata.optString("sourceId", ""));
            document.put("sourceUrl", metadata.optString("sourceUrl", ""));
            document.put("bookTitle", metadata.optString("bookTitle", title));
            document.put("sha256", checksum);
            document.put("mimeType", mime == null ? "application/pdf" : mime);
            document.put("ingestionStatus", "awaiting_authorised_text_extraction");
            document.put("licenseStatus", "not_confirmed");
            document.put("storageMode", "device_document_reference");
            document.put("sourceStatus", "pending_verification");
            document.put("retrievable", false);
            documents(state).put(document);
            return document;
        } catch (JSONException invalid) {
            return null;
        }
    }

    static JSONObject addTeacherLesson(JSONObject state, JSONObject metadata,
                                       String title, String chapter, String topic,
                                       String body, String author,
                                       String sourceTitle, String sourceUrl,
                                       boolean permissionConfirmed) {
        return addTeacherLesson(state, metadata, title, chapter, topic, body, author,
                sourceTitle, sourceUrl, permissionConfirmed, "");
    }

    static JSONObject addTeacherLesson(JSONObject state, JSONObject metadata,
                                       String title, String chapter, String topic,
                                       String body, String author,
                                       String sourceTitle, String sourceUrl,
                                       boolean permissionConfirmed, String canonicalTerms) {
        String text = body == null ? "" : body.trim();
        if (!permissionConfirmed || text.isEmpty() || text.length() > MAX_LESSON_CHARACTERS
                || documents(state).length() >= MAX_DOCUMENTS
                || storedTextCharacters(state) + text.length() > 300000) return null;
        if (metadata == null || title == null || title.trim().isEmpty()) return null;
        if (!NativeCore.validateAcademicRecord(
                metadata.optString("boardId", "other"),
                metadata.optString("academicYear", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR),
                metadata.optString("schoolClass", "Class 7"),
                metadata.optString("medium", "English"),
                metadata.optString("subject", "Mathematics"),
                safe(chapter, "Unassigned chapter"), safe(topic, title), text)) return null;

        JSONObject document = newDocument(metadata, title.trim(),
                "teacher-authored-lesson", "permission_confirmed_by_author");
        JSONObject chunk = new JSONObject();
        try {
            String chunkId = "chunk-" + Long.toHexString(System.currentTimeMillis());
            chunk.put("id", chunkId);
            chunk.put("chapter", safe(chapter, "Unassigned chapter"));
            chunk.put("topic", safe(topic, title));
            chunk.put("difficulty", safe(metadata.optString("difficulty", "Medium"), "Medium"));
            chunk.put("text", text);
            chunk.put("proofreadText", "");
            chunk.put("author", safe(author, "Teacher"));
            chunk.put("sourceTitle", safe(sourceTitle, "Teacher-authored material"));
            chunk.put("sourceUrl", sourceUrl == null ? "" : sourceUrl.trim());
            chunk.put("canonicalTerms", canonicalTerms == null ? "" : canonicalTerms.trim());
            chunk.put("createdAt", System.currentTimeMillis());
            chunk.put("autoProofreadPassed", false);
            chunk.put("humanVerified", false);
            chunk.put("qualityStatus", "pending_auto_proofread");
            JSONArray chunks = new JSONArray();
            chunks.put(chunk);
            document.put("chunks", chunks);
            document.put("chapter", safe(chapter, "Unassigned chapter"));
            document.put("topic", safe(topic, title));
            document.put("sourceStatus", "pending_review");
            document.put("storageMode", "teacher_authored_text");
            document.put("licenseStatus", "permission_confirmed_by_author");
            document.put("ingestionStatus", "text_indexed_pending_review");
            document.put("retrievable", false);
            documents(state).put(document);
            return document;
        } catch (JSONException invalid) {
            return null;
        }
    }

    static AcademicProofreader.Result runProofread(JSONObject state, String documentId, String chunkId) {
        JSONObject document = findDocument(state, documentId);
        JSONObject chunk = findChunk(document, chunkId);
        if (chunk == null) return null;
        AcademicProofreader.Result result = AcademicProofreader.inspect(
                chunk.optString("text", ""),
                document == null ? "" : document.optString("medium", ""),
                chunk.optString("canonicalTerms", ""));
        try {
            chunk.put("proofreadText", result.normalizedText);
            chunk.put("autoProofreadPassed", result.passed);
            chunk.put("proofreadAt", System.currentTimeMillis());
            chunk.put("proofreadCorrections", toJsonArray(result.corrections));
            chunk.put("proofreadIssues", toJsonArray(result.issues));
            chunk.put("qualityStatus", result.passed ? "awaiting_human_verification" : "needs_correction");
            document.put("sourceStatus", "pending_review");
            document.put("retrievable", false);
        } catch (JSONException ignored) { }
        return result;
    }

    static boolean approveChunk(JSONObject state, String documentId, String chunkId,
                                 String reviewer, boolean spellingVerified,
                                 boolean sourceAndRightsVerified) {
        JSONObject document = findDocument(state, documentId);
        JSONObject chunk = findChunk(document, chunkId);
        if (document == null || chunk == null || reviewer == null || reviewer.trim().isEmpty()
                || !spellingVerified || !sourceAndRightsVerified
                || !chunk.optBoolean("autoProofreadPassed", false)
                || !"permission_confirmed_by_author".equals(document.optString("licenseStatus", ""))) {
            return false;
        }
        try {
            String proofread = chunk.optString("proofreadText", "");
            if (proofread.trim().isEmpty()) return false;
            chunk.put("text", proofread);
            chunk.put("humanVerified", true);
            chunk.put("verifiedBy", reviewer.trim());
            chunk.put("verifiedAt", System.currentTimeMillis());
            chunk.put("qualityStatus", "verified");
            document.put("sourceStatus", "latest");
            document.put("retrievable", true);
            archiveSupersededVersions(state, document);
            return true;
        } catch (JSONException ignored) {
            return false;
        }
    }

    static boolean attachQuiz(JSONObject state, String documentId, String chunkId,
                              String question, String[] options, int answerIndex,
                              String explanation) {
        JSONObject document = findDocument(state, documentId);
        JSONObject chunk = findChunk(document, chunkId);
        String cleanQuestion = question == null ? "" : question.trim();
        if (document == null || chunk == null || cleanQuestion.isEmpty()
                || cleanQuestion.length() > 500 || options == null || options.length != 4
                || answerIndex < 0 || answerIndex >= 4
                || !NativeCore.validateAcademicRecord(
                        document.optString("boardId", "other"),
                        document.optString("academicYear", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR),
                        document.optString("schoolClass", "Class 7"),
                        document.optString("medium", "English"),
                        document.optString("subject", "Mathematics"),
                        chunk.optString("chapter", "Unassigned chapter"),
                        chunk.optString("topic", "Lesson question"), cleanQuestion)) return false;
        JSONArray choices = new JSONArray();
        for (String option : options) {
            String clean = option == null ? "" : option.trim();
            if (clean.isEmpty() || clean.length() > 200) return false;
            choices.put(clean);
        }
        JSONObject quiz = new JSONObject();
        try {
            quiz.put("question", cleanQuestion);
            quiz.put("options", choices);
            quiz.put("answerIndex", answerIndex);
            quiz.put("explanation", explanation == null ? "" : explanation.trim());
            quiz.put("author", chunk.optString("author", "Teacher"));
            quiz.put("createdAt", System.currentTimeMillis());
            chunk.put("quiz", quiz);
            return true;
        } catch (JSONException invalid) {
            return false;
        }
    }

    static boolean quizCompleted(JSONObject state, String chunkId) {
        JSONObject progress = state.optJSONObject("academicLessonQuizProgress");
        return progress != null && progress.optBoolean(chunkId, false);
    }

    static boolean markQuizCompleted(JSONObject state, String chunkId) {
        if (chunkId == null || chunkId.trim().isEmpty() || quizCompleted(state, chunkId)) return false;
        JSONObject progress = state.optJSONObject("academicLessonQuizProgress");
        if (progress == null) progress = new JSONObject();
        try {
            progress.put(chunkId, true);
            state.put("academicLessonQuizProgress", progress);
            return true;
        } catch (JSONException invalid) {
            return false;
        }
    }

    static List<JSONObject[]> verifiedChunks(JSONObject state, String boardId,
                                              String academicYear, String schoolClass,
                                              String medium, String subject) {
        List<JSONObject[]> result = new ArrayList<>();
        JSONArray list = documents(state);
        for (int docIndex = 0; docIndex < list.length(); docIndex++) {
            JSONObject document = list.optJSONObject(docIndex);
            if (document == null || !document.optBoolean("retrievable", false)
                    || !"latest".equals(document.optString("sourceStatus", ""))
                    || !matches(document, boardId, academicYear, schoolClass, medium, subject)) {
                continue;
            }
            JSONArray chunks = chunks(document);
            for (int chunkIndex = 0; chunkIndex < chunks.length(); chunkIndex++) {
                JSONObject chunk = chunks.optJSONObject(chunkIndex);
                if (chunk != null && chunk.optBoolean("humanVerified", false)
                        && "verified".equals(chunk.optString("qualityStatus", ""))) {
                    result.add(new JSONObject[]{document, chunk});
                }
            }
        }
        return result;
    }

    static boolean archiveDocument(JSONObject state, String documentId) {
        JSONObject document = findDocument(state, documentId);
        if (document == null) return false;
        try {
            document.put("sourceStatus", "archived");
            document.put("retrievable", false);
            document.put("archivedAt", System.currentTimeMillis());
            return true;
        } catch (JSONException ignored) {
            return false;
        }
    }

    static JSONObject findChunk(JSONObject document, String chunkId) {
        if (document == null || chunkId == null) return null;
        JSONArray chunks = document.optJSONArray("chunks");
        if (chunks == null) return null;
        for (int index = 0; index < chunks.length(); index++) {
            JSONObject chunk = chunks.optJSONObject(index);
            if (chunk != null && chunkId.equals(chunk.optString("id", ""))) return chunk;
        }
        return null;
    }

    static JSONObject pendingChunk(JSONObject document) {
        JSONArray chunks = document == null ? null : document.optJSONArray("chunks");
        if (chunks == null || chunks.length() == 0) return null;
        return chunks.optJSONObject(0);
    }

    static JSONObject metadata(String board, String academicYear, String schoolClass,
                                String medium, String subject, String edition) {
        return metadata(null, board, academicYear, schoolClass, medium, subject, edition);
    }

    static JSONObject metadata(JSONObject state, String board, String academicYear,
                                String schoolClass, String medium, String subject,
                                String edition) {
        JSONObject result = new JSONObject();
        try {
            result.put("boardId", state == null
                    ? AcademicSourceCatalog.boardId(board)
                    : AcademicSourceRegistry.boardId(state, board));
            result.put("board", board);
            result.put("academicYear", safe(academicYear, AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR));
            result.put("schoolClass", schoolClass);
            result.put("grade", gradeNumber(schoolClass));
            result.put("medium", medium);
            result.put("subject", subject);
            result.put("difficulty", "Medium");
            result.put("edition", safe(edition, academicYear));
        } catch (JSONException ignored) { }
        return result;
    }

    static int count(JSONObject state, String boardId, String academicYear, String schoolClass,
                     String medium, String subject, String status) {
        JSONArray list = documents(state);
        int count = 0;
        for (int index = 0; index < list.length(); index++) {
            JSONObject item = list.optJSONObject(index);
            if (item == null) continue;
            if (matches(item, boardId, academicYear, schoolClass, medium, subject)
                    && (status == null || status.equals(item.optString("sourceStatus", "")))) count++;
        }
        return count;
    }

    static int storedTextCharacters(JSONObject state) {
        JSONArray list = documents(state);
        int total = 0;
        for (int index = 0; index < list.length(); index++) {
            JSONObject document = list.optJSONObject(index);
            JSONArray chunks = chunks(document);
            for (int chunkIndex = 0; chunkIndex < chunks.length(); chunkIndex++) {
                JSONObject chunk = chunks.optJSONObject(chunkIndex);
                if (chunk != null) total += chunk.optString("text", "").length();
            }
        }
        return total;
    }

    static JSONArray chunks(JSONObject document) {
        JSONArray result = document == null ? null : document.optJSONArray("chunks");
        return result == null ? new JSONArray() : result;
    }

    static boolean matches(JSONObject document, String boardId, String academicYear,
                            String schoolClass, String medium, String subject) {
        return equalsFilter(boardId, document.optString("boardId", ""))
                && equalsFilter(academicYear, document.optString("academicYear", ""))
                && equalsFilter(schoolClass, document.optString("schoolClass", ""))
                && equalsFilter(medium, document.optString("medium", ""))
                && equalsFilter(subject, document.optString("subject", ""));
    }

    private static boolean equalsFilter(String expected, String actual) {
        return expected == null || expected.isEmpty() || "All".equals(expected)
                || expected.equals(actual);
    }

    private static JSONObject newDocument(JSONObject metadata, String title,
                                          String sourceType, String licenseStatus) {
        JSONObject document = new JSONObject();
        try {
            document.put("id", "acad-" + Long.toHexString(System.currentTimeMillis())
                    + "-" + Integer.toHexString(title.hashCode()));
            document.put("title", title);
            document.put("sourceType", sourceType);
            document.put("licenseStatus", licenseStatus);
            document.put("createdAt", System.currentTimeMillis());
            document.put("sourceStatus", "pending_verification");
            document.put("retrievable", false);
            document.put("boardId", metadata.optString("boardId", "other"));
            document.put("board", metadata.optString("board", "Other State Board"));
            document.put("academicYear", metadata.optString("academicYear", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR));
            document.put("schoolClass", metadata.optString("schoolClass", "Class 7"));
            document.put("grade", metadata.optInt("grade", 7));
            document.put("medium", metadata.optString("medium", "English"));
            document.put("subject", metadata.optString("subject", "Mathematics"));
            document.put("difficulty", metadata.optString("difficulty", "Medium"));
            document.put("edition", metadata.optString("edition", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR));
        } catch (JSONException ignored) { }
        return document;
    }

    private static void archiveSupersededVersions(JSONObject state, JSONObject current) {
        JSONArray list = documents(state);
        String boardId = current.optString("boardId", "");
        String schoolClass = current.optString("schoolClass", "");
        String medium = current.optString("medium", "");
        String subject = current.optString("subject", "");
        String chapter = current.optString("chapter", "");
        String currentEdition = current.optString("edition", "");
        int currentYear = yearStart(current.optString("academicYear", ""));
        for (int index = 0; index < list.length(); index++) {
            JSONObject old = list.optJSONObject(index);
            if (old == null || old == current) continue;
            boolean sameCourse = boardId.equals(old.optString("boardId", ""))
                    && schoolClass.equals(old.optString("schoolClass", ""))
                    && medium.equals(old.optString("medium", ""))
                    && subject.equals(old.optString("subject", ""))
                    && chapter.equals(old.optString("chapter", ""));
            int oldYear = yearStart(old.optString("academicYear", ""));
            String oldEdition = old.optString("edition", "");
            boolean newerYear = oldYear > 0 && currentYear > oldYear;
            boolean newerEditionSameYear = oldYear > 0 && currentYear == oldYear
                    && !currentEdition.isEmpty() && !oldEdition.isEmpty()
                    && !currentEdition.equals(oldEdition);
            if (sameCourse && (newerYear || newerEditionSameYear)) {
                try {
                    old.put("sourceStatus", "archived");
                    old.put("retrievable", false);
                    old.put("archivedAt", System.currentTimeMillis());
                } catch (JSONException ignored) { }
            }
        }
    }

    private static int yearStart(String year) {
        if (year == null || year.length() < 4) return 0;
        try { return Integer.parseInt(year.substring(0, 4)); }
        catch (NumberFormatException invalid) { return 0; }
    }

    private static int gradeNumber(String schoolClass) {
        if (schoolClass == null) return 7;
        String digits = schoolClass.replaceAll("[^0-9]", "");
        try { return Math.max(1, Math.min(12, Integer.parseInt(digits))); }
        catch (NumberFormatException invalid) { return 7; }
    }

    private static String displayName(Context context, Uri uri) {
        try (Cursor cursor = context.getContentResolver().query(uri,
                new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (index >= 0) return cursor.getString(index);
            }
        } catch (RuntimeException ignored) { }
        return uri.getLastPathSegment();
    }

    private static String sha256(ContentResolver resolver, Uri uri) {
        try (InputStream input = resolver.openInputStream(uri)) {
            if (input == null) return "";
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[8192];
            int read;
            long total = 0;
            while ((read = input.read(buffer)) != -1) {
                total += read;
                if (total > 150L * 1024L * 1024L) return "";
                digest.update(buffer, 0, read);
            }
            StringBuilder output = new StringBuilder();
            for (byte value : digest.digest()) output.append(String.format(java.util.Locale.ROOT, "%02x", value & 0xff));
            return output.toString();
        } catch (Exception unavailable) {
            return "";
        }
    }

    private static JSONArray toJsonArray(String[] values) {
        JSONArray result = new JSONArray();
        for (String value : values) result.put(value);
        return result;
    }

    private static String safe(String value, String fallback) {
        return value == null || value.trim().isEmpty() ? fallback : value.trim();
    }
}
