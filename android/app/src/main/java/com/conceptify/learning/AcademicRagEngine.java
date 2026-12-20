package com.conceptify.learning;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

final class AcademicRagEngine {
    static final class Filters {
        final String boardId;
        final String academicYear;
        final String schoolClass;
        final String medium;
        final String subject;

        Filters(String boardId, String academicYear, String schoolClass,
                String medium, String subject) {
            this.boardId = boardId;
            this.academicYear = academicYear;
            this.schoolClass = schoolClass;
            this.medium = medium;
            this.subject = subject;
        }
    }

    static final class Passage {
        final String documentId;
        final String title;
        final String board;
        final String academicYear;
        final String schoolClass;
        final String medium;
        final String subject;
        final String difficulty;
        final String chapter;
        final String topic;
        final String sourceTitle;
        final String sourceUrl;
        final String text;
        final int pageStart;
        final int pageEnd;
        final int score;

        Passage(String documentId, String title, String board, String academicYear,
                String schoolClass, String medium, String subject, String chapter,
                String topic, String sourceTitle, String sourceUrl, String text,
                String difficulty, int pageStart, int pageEnd, int score) {
            this.documentId = documentId;
            this.title = title;
            this.board = board;
            this.academicYear = academicYear;
            this.schoolClass = schoolClass;
            this.medium = medium;
            this.subject = subject;
            this.difficulty = difficulty == null || difficulty.trim().isEmpty()
                    ? "Medium" : difficulty;
            this.chapter = chapter;
            this.topic = topic;
            this.sourceTitle = sourceTitle;
            this.sourceUrl = sourceUrl;
            this.text = text;
            this.pageStart = Math.max(0, pageStart);
            this.pageEnd = Math.max(this.pageStart, pageEnd);
            this.score = score;
        }

        String citation() {
            String pages = pageStart > 0
                    ? " · pp. " + pageStart + (pageEnd > pageStart ? "–" + pageEnd : "")
                    : "";
            return "[" + sourceTitle + " · " + board + " · " + academicYear + " · "
                    + schoolClass + " · " + medium + " · " + subject + " · "
                    + difficulty + " · " + chapter + pages + "]";
        }
    }

    private AcademicRagEngine() { }

    static List<Passage> retrieve(JSONObject state, String question, Filters filters, int limit) {
        List<Passage> matches = new ArrayList<>();
        if (question == null || question.trim().isEmpty() || filters == null) return matches;
        String[] queryTerms = terms(question);
        if (queryTerms.length == 0) return matches;

        JSONArray documents = AcademicContentStore.documents(state);
        for (int docIndex = 0; docIndex < documents.length(); docIndex++) {
            JSONObject document = documents.optJSONObject(docIndex);
            if (document == null || !document.optBoolean("retrievable", false)
                    || !"latest".equals(document.optString("sourceStatus", ""))
                    || !AcademicContentStore.matches(document, filters.boardId,
                    filters.academicYear, filters.schoolClass, filters.medium, filters.subject)) {
                continue;
            }
            JSONArray chunks = AcademicContentStore.chunks(document);
            for (int chunkIndex = 0; chunkIndex < chunks.length(); chunkIndex++) {
                JSONObject chunk = chunks.optJSONObject(chunkIndex);
                if (chunk == null || !chunk.optBoolean("humanVerified", false)
                        || !"verified".equals(chunk.optString("qualityStatus", ""))) continue;
                String text = chunk.optString("text", "");
                String topic = chunk.optString("topic", "");
                String title = document.optString("title", "Verified lesson");
                int score = score(queryTerms, question, title, topic,
                        chunk.optString("chapter", ""), text);
                if (score <= 0) continue;
                matches.add(new Passage(
                        document.optString("id", ""),
                        title,
                        document.optString("board", ""),
                        document.optString("academicYear", ""),
                        document.optString("schoolClass", ""),
                        document.optString("medium", ""),
                        document.optString("subject", ""),
                        chunk.optString("chapter", ""),
                        topic,
                        chunk.optString("sourceTitle", title),
                        chunk.optString("sourceUrl", ""),
                        text,
                        document.optString("difficulty", chunk.optString("difficulty", "Medium")),
                        chunk.optInt("pageStart", 0),
                        chunk.optInt("pageEnd", chunk.optInt("pageStart", 0)),
                        score));
            }
        }
        Collections.sort(matches, Comparator.comparingInt((Passage passage) -> passage.score).reversed());
        int safeLimit = Math.max(1, Math.min(8, limit));
        if (matches.size() > safeLimit) return new ArrayList<>(matches.subList(0, safeLimit));
        return matches;
    }

    static String buildGroundedPrompt(String question, List<Passage> passages) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("SYSTEM POLICY\n")
                .append("You are Conceptify, a school learning tutor. Answer only from the supplied verified source passages. ")
                .append("Do not use model memory to invent syllabus facts, definitions, formulas, dates or textbook quotations. ")
                .append("If the passages do not contain enough evidence, say that the approved source library does not contain the answer yet. ")
                .append("Explain in small age-appropriate steps, preserve exact source terminology and spelling, and cite every factual claim using the passage citation. ")
                .append("Never claim a document is current unless its board, class, medium and academic-year metadata match the request. Apply a second-pass spelling and punctuation review without changing facts or formulas. ")
                .append("For Mathematics, solve one operation at a time, ask the learner to supply the next step, and give a hint before revealing a worked explanation after a correct attempt. ")
                .append("For Science, explain the concept, connect it to a real-life example, then create short checks and a diagram/experiment question only when the verified passages support them. ")
                .append("For History, Geography and Civics, teach sequence, chronology, cause-and-effect and definitions from the selected source; do not invent dates or map facts. ")
                .append("For English, Hindi, Sanskrit and Urdu, provide short grammar, comprehension and writing practice, but never claim that an automated spelling check guarantees zero spelling errors. ")
                .append("Respect the passage difficulty label (Easy, Medium or Board Exam Level) and do not silently promote starter material to board-exam content. ")
                .append("Do not reproduce long copyrighted passages; paraphrase and keep references short.\n\n");
        prompt.append("VERIFIED SOURCE CONTEXT\n");
        if (passages == null || passages.isEmpty()) {
            prompt.append("[No verified source passage was retrieved. Do not answer from memory.]\n");
        } else {
            for (int index = 0; index < passages.size(); index++) {
                Passage passage = passages.get(index);
                prompt.append("SOURCE ").append(index + 1).append(" ")
                        .append(passage.citation()).append("\n")
                        .append("Topic: ").append(passage.topic).append("\n")
                        .append("Difficulty: ").append(passage.difficulty).append("\n")
                        .append(passage.text).append("\n\n");
            }
        }
        prompt.append("LEARNER QUESTION\n").append(question == null ? "" : question.trim());
        return prompt.toString();
    }

    static String noEvidenceMessage() {
        return "No teacher-verified passage matched this board, class, medium, subject and academic year. Add or approve source material before asking the tutor to answer.";
    }

    private static int score(String[] terms, String question, String title,
                             String topic, String chapter, String body) {
        String all = (title + " " + topic + " " + chapter + " " + body).toLowerCase(Locale.ROOT);
        String wholeQuestion = question.toLowerCase(Locale.ROOT).trim();
        int total = 0;
        if (!topic.isEmpty() && wholeQuestion.contains(topic.toLowerCase(Locale.ROOT))) total += 4;
        if (!chapter.isEmpty() && wholeQuestion.contains(chapter.toLowerCase(Locale.ROOT))) total += 2;
        for (String term : terms) {
            if (term.length() < 2) continue;
            if (all.contains(term)) total += body.toLowerCase(Locale.ROOT).contains(term) ? 2 : 1;
        }
        return total;
    }

    private static String[] terms(String query) {
        return query.toLowerCase(Locale.ROOT)
                .replaceAll("[^\\p{L}\\p{M}\\p{N}]+", " ")
                .trim().split("\\s+");
    }
}
