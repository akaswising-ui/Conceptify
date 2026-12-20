package com.conceptify.learning;

import android.content.Context;
import android.net.Uri;

import com.tom_roush.pdfbox.android.PDFBoxResourceLoader;
import com.tom_roush.pdfbox.io.MemoryUsageSetting;
import com.tom_roush.pdfbox.pdmodel.PDDocument;
import com.tom_roush.pdfbox.text.PDFTextStripper;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

final class AcademicPdfIngestor {
    static final class Result {
        final boolean success;
        final int pageCount;
        final int extractedPages;
        final int chunkCount;
        final String message;

        Result(boolean success, int pageCount, int extractedPages,
               int chunkCount, String message) {
            this.success = success;
            this.pageCount = pageCount;
            this.extractedPages = extractedPages;
            this.chunkCount = chunkCount;
            this.message = message;
        }
    }

    private static final long MAX_PDF_BYTES = 40L * 1024L * 1024L;
    private static final int MAX_PAGES = 180;
    private static final int MAX_EXTRACTED_CHARACTERS = 300000;
    private static final int CHUNK_CHARACTERS = 2200;

    private AcademicPdfIngestor() { }

    static Result ingest(Context context, JSONObject state, JSONObject document, Uri uri) {
        if (document == null || uri == null) {
            return failure("The PDF reference or file location is missing.");
        }
        if (!document.optBoolean("permissionConfirmedByUser", false)
                || !"permission_confirmed_by_author".equals(
                document.optString("licenseStatus", ""))) {
            return failure("Text extraction is blocked until ownership or written indexing permission is confirmed.");
        }
        if (AcademicContentStore.storedTextCharacters(state) >= MAX_EXTRACTED_CHARACTERS) {
            return failure("The local approved-text storage limit has been reached. Archive or remove old material before importing more.");
        }

        try {
            PDFBoxResourceLoader.init(context.getApplicationContext());
            JSONArray chunks = new JSONArray();
            int totalCharacters = 0;
            int extractedPages = 0;
            int pageCount;

            try (InputStream raw = context.getContentResolver().openInputStream(uri);
                 PDDocument pdf = loadDocument(raw)) {
                if (pdf == null) return failure("The PDF could not be opened.");
                pageCount = pdf.getNumberOfPages();
                if (pageCount < 1) return failure("The PDF has no pages.");
                if (pageCount > MAX_PAGES) {
                    return failure("This importer supports up to " + MAX_PAGES
                            + " pages per PDF. Split the document into smaller licensed sections.");
                }

                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setSortByPosition(true);
                String sourceTitle = document.optString("title", "Imported PDF");
                String sourceUrl = document.optString("sourceUrl", "");
                String chapter = document.optString("chapter", "");
                String author = "Licensed PDF import";

                for (int page = 1; page <= pageCount; page++) {
                    stripper.setStartPage(page);
                    stripper.setEndPage(page);
                    String pageText = clean(stripper.getText(pdf));
                    if (pageText.isEmpty()) continue;
                    extractedPages++;
                    List<String> pieces = splitText(pageText, CHUNK_CHARACTERS);
                    for (String piece : pieces) {
                        if (piece.isEmpty()) continue;
                        String topic = chapter.isEmpty() ? "Page " + page : chapter + " · page " + page;
                        if (!NativeCore.validateAcademicRecord(
                                document.optString("boardId", "other"),
                                document.optString("academicYear", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR),
                                document.optString("schoolClass", "Class 7"),
                                document.optString("medium", "English"),
                                document.optString("subject", "Mathematics"),
                                chapter.isEmpty() ? "PDF pages" : chapter, topic, piece)) {
                            return failure("Rust rejected a PDF text chunk because its curriculum metadata or text bounds are invalid.");
                        }
                        int stored = AcademicContentStore.storedTextCharacters(state);
                        if (stored + totalCharacters + piece.length() > MAX_EXTRACTED_CHARACTERS) {
                            return failure("Text extraction reached the local " + MAX_EXTRACTED_CHARACTERS
                                    + "-character index limit. Import a smaller chapter or document.");
                        }
                        JSONObject chunk = new JSONObject();
                        try {
                            chunk.put("id", "pdf-" + Long.toHexString(System.currentTimeMillis())
                                    + "-" + page + "-" + chunks.length());
                            chunk.put("chapter", chapter.isEmpty() ? "PDF pages" : chapter);
                            chunk.put("topic", topic);
                            chunk.put("difficulty", document.optString("difficulty", "Medium"));
                            chunk.put("text", piece);
                            chunk.put("proofreadText", "");
                            chunk.put("canonicalTerms", "");
                            chunk.put("author", author);
                            chunk.put("sourceTitle", sourceTitle);
                            chunk.put("sourceUrl", sourceUrl);
                            chunk.put("pageStart", page);
                            chunk.put("pageEnd", page);
                            chunk.put("createdAt", System.currentTimeMillis());
                            chunk.put("autoProofreadPassed", false);
                            chunk.put("humanVerified", false);
                            chunk.put("qualityStatus", "pending_auto_proofread");
                            chunks.put(chunk);
                            totalCharacters += piece.length();
                        } catch (JSONException invalid) {
                            return failure("The extracted PDF text could not be indexed.");
                        }
                    }
                }
            }

            if (chunks.length() == 0 || extractedPages == 0) {
                return new Result(false, pageCount, 0, 0,
                        "No selectable text was found. This may be a scanned/image-only PDF; OCR is not installed, so it has not been added to RAG.");
            }

            try {
                document.put("chunks", chunks);
                document.put("sourceType", "licensed-pdf-text");
                document.put("storageMode", "local_extracted_text");
                document.put("ingestionStatus", "text_extracted_pending_proofread_and_human_review");
                document.put("sourceStatus", "pending_review");
                document.put("retrievable", false);
                document.put("pageCount", pageCount);
                document.put("extractedPages", extractedPages);
                document.put("extractedCharacters", totalCharacters);
                document.put("extractedAt", System.currentTimeMillis());
                document.put("edition", document.optString("edition",
                        document.optString("academicYear", AcademicSourceCatalog.CURRENT_ACADEMIC_YEAR)));
                return new Result(true, pageCount, extractedPages, chunks.length(),
                        "Extracted " + totalCharacters + " characters from " + extractedPages
                                + " text page(s). Run proofreading and teacher review before RAG can use this material.");
            } catch (JSONException invalid) {
                return failure("The extracted PDF text could not be saved.");
            }
        } catch (Exception failure) {
            return new Result(false, 0, 0, 0,
                    "PDF text extraction failed: " + safeMessage(failure));
        }
    }

    static List<String> splitText(String source, int maxCharacters) {
        List<String> output = new ArrayList<>();
        String text = clean(source);
        int limit = Math.max(300, maxCharacters);
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(text.length(), start + limit);
            if (end < text.length()) {
                int paragraph = text.lastIndexOf("\n\n", end);
                int space = text.lastIndexOf(' ', end);
                int line = text.lastIndexOf('\n', end);
                int boundary = Math.max(paragraph, Math.max(space, line));
                if (boundary > start + limit / 2) end = boundary;
            }
            String part = text.substring(start, end).trim();
            if (!part.isEmpty()) output.add(part);
            start = end;
            while (start < text.length() && Character.isWhitespace(text.charAt(start))) start++;
        }
        return output;
    }

    private static PDDocument loadDocument(InputStream stream) throws IOException {
        if (stream == null) return null;
        return PDDocument.load(new SizeLimitedInputStream(stream, MAX_PDF_BYTES),
                MemoryUsageSetting.setupTempFileOnly());
    }

    private static String clean(String value) {
        if (value == null) return "";
        return value.replace(String.valueOf((char) 0), "").replace("\r\n", "\n")
                .replace('\r', '\n').trim();
    }

    private static Result failure(String message) {
        return new Result(false, 0, 0, 0, message);
    }

    private static String safeMessage(Exception failure) {
        String message = failure.getMessage();
        return message == null || message.trim().isEmpty()
                ? failure.getClass().getSimpleName() : message.trim();
    }

    private static final class SizeLimitedInputStream extends FilterInputStream {
        private final long maximum;
        private long consumed;

        SizeLimitedInputStream(InputStream input, long maximum) {
            super(input);
            this.maximum = maximum;
        }

        @Override public int read() throws IOException {
            int value = super.read();
            if (value != -1) {
                consumed++;
                verifyLimit();
            }
            return value;
        }

        @Override public int read(byte[] buffer, int offset, int length) throws IOException {
            int read = super.read(buffer, offset, (int) Math.min(length, maximum - consumed + 1));
            if (read > 0) {
                consumed += read;
                verifyLimit();
            }
            return read;
        }

        private void verifyLimit() throws IOException {
            if (consumed > maximum) throw new IOException("PDF exceeds the 40 MB import limit.");
        }
    }
}
