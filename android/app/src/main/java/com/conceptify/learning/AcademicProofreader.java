package com.conceptify.learning;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

final class AcademicProofreader {
    static final class Result {
        final String normalizedText;
        final String[] corrections;
        final String[] issues;
        final boolean passed;

        Result(String normalizedText, String[] corrections, String[] issues, boolean passed) {
            this.normalizedText = normalizedText;
            this.corrections = corrections;
            this.issues = issues;
            this.passed = passed;
        }
    }

    private static final Pattern MULTIPLE_SPACES = Pattern.compile("[ \t]{2,}");
    private static final Pattern SPACE_BEFORE_PUNCTUATION = Pattern.compile("\\s+([,.;:!?])");
    private static final Pattern REPEATED_PUNCTUATION = Pattern.compile("([!?.,;:])\\1{1,}");
    private static final Pattern ORPHAN_DEVANAGARI_MARK =
            Pattern.compile("(^|\\s)[\\u093E-\\u094C\\u0902\\u0903\\u0901]");

    private AcademicProofreader() { }

    static Result inspect(String source) {
        List<String> corrections = new ArrayList<>();
        List<String> issues = new ArrayList<>();
        String original = source == null ? "" : source;
        String text = Normalizer.normalize(original, Normalizer.Form.NFC);

        String replaced = MULTIPLE_SPACES.matcher(text).replaceAll(" ");
        if (!replaced.equals(text)) corrections.add("Repeated spaces were normalised.");
        text = replaced;

        replaced = SPACE_BEFORE_PUNCTUATION.matcher(text).replaceAll("$1");
        if (!replaced.equals(text)) corrections.add("Spaces before punctuation were removed.");
        text = replaced;

        replaced = REPEATED_PUNCTUATION.matcher(text).replaceAll("$1");
        if (!replaced.equals(text)) corrections.add("Repeated punctuation was reduced to one mark.");
        text = replaced;

        if (ORPHAN_DEVANAGARI_MARK.matcher(text).find()) {
            issues.add("A Devanagari vowel sign or nasal mark appears at the start of a word. Check Hindi/Sanskrit matra placement.");
        }
        if (hasUnpairedSurrogate(text)) {
            issues.add("The text contains an incomplete Unicode character. Replace it with the complete character.");
        }
        if (text.trim().isEmpty()) {
            issues.add("The lesson text is empty.");
        }
        return new Result(text, corrections.toArray(new String[0]),
                issues.toArray(new String[0]), issues.isEmpty());
    }

    static String buildAiProofreadingPrompt(String text, String language, String canonicalTerms) {
        String safeLanguage = language == null || language.trim().isEmpty()
                ? "the source language" : language.trim();
        String safeTerms = canonicalTerms == null ? "" : canonicalTerms.trim();
        return "SYSTEM RULES\\n"
                + "You are a strict textbook proofreader for " + safeLanguage + ".\\n"
                + "Correct only spelling, matras/diacritics, grammar agreement and punctuation.\\n"
                + "Preserve the original meaning, facts, formulas, answer keys, examples and level.\\n"
                + "Do not add explanations, new facts, citations or syllabus content.\\n"
                + "Use the exact canonical textbook terminology supplied below. Never silently replace a technical term with a synonym.\\n"
                + "If a phrase is ambiguous, keep it unchanged and list it for human review.\\n"
                + "Return JSON with keys: corrected_text, changes, unresolved_questions.\\n"
                + "A separate teacher/editor must approve the result before any learner can see it.\\n\\n"
                + "CANONICAL TERMS\\n" + safeTerms + "\\n\\n"
                + "TEXT TO CHECK\\n" + (text == null ? "" : text);
    }

    static String reviewSummary(Result result) {
        if (result == null) return "No proofread result is available.";
        StringBuilder summary = new StringBuilder();
        summary.append(result.passed
                ? "Automated formatting and script checks passed."
                : "Automated checks found issues that need correction.");
        if (result.corrections.length > 0) {
            summary.append("\nAutomatic normalisations:");
            for (String correction : result.corrections) summary.append("\n• ").append(correction);
        }
        if (result.issues.length > 0) {
            summary.append("\nReview required:");
            for (String issue : result.issues) summary.append("\n• ").append(issue);
        }
        summary.append("\nThis is not a full dictionary-based spelling or grammar proofreader. A teacher/editor must still verify exact textbook terminology and meaning.");
        return summary.toString();
    }

    private static boolean hasUnpairedSurrogate(String text) {
        for (int index = 0; index < text.length(); index++) {
            char current = text.charAt(index);
            if (Character.isHighSurrogate(current)) {
                if (index + 1 >= text.length() || !Character.isLowSurrogate(text.charAt(index + 1))) return true;
                index++;
            } else if (Character.isLowSurrogate(current)) {
                return true;
            }
        }
        return false;
    }
}
