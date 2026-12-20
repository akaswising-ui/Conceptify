package com.conceptify.learning;

final class MathMicroLessonEngine {
    static final class Step {
        final int index;
        final String prompt;
        final String expectedAnswer;
        final String hint;
        final String explanation;

        Step(int index, String prompt, String expectedAnswer, String hint, String explanation) {
            this.index = index;
            this.prompt = prompt;
            this.expectedAnswer = expectedAnswer;
            this.hint = hint;
            this.explanation = explanation;
        }
    }

    private static final Step[] EQUATION_STEPS = {
            new Step(0, "3x + 5 = 20. Subtract 5 from both sides. What is 20 − 5?",
                    "15", "Keep the equation balanced: subtract the same 5 from the left and right.",
                    "Subtracting 5 from both sides gives 3x = 15."),
            new Step(1, "Now 3x = 15. Divide both sides by 3. What is 15 ÷ 3?",
                    "5", "x is multiplied by 3. Use the inverse operation: divide by 3.",
                    "Dividing both sides by 3 gives x = 5."),
            new Step(2, "Check x = 5. What is 3 × 5 + 5?",
                    "20", "Substitute 5 for x, then multiply before adding.",
                    "3 × 5 + 5 = 15 + 5 = 20, which matches the original right-hand side.")
    };

    private MathMicroLessonEngine() { }

    static int stepCount() { return EQUATION_STEPS.length; }

    static Step step(int index) {
        return EQUATION_STEPS[Math.max(0, Math.min(index, EQUATION_STEPS.length - 1))];
    }

    static boolean isCorrect(int index, String answer) {
        if (answer == null) return false;
        String cleaned = answer.replaceAll("\\s+", "").replace(",", "");
        return step(index).expectedAnswer.equals(cleaned);
    }

    static String lessonTitle() { return "Solve a linear equation · Hint-first practice"; }

    static String instruction() {
        return "Solve 3x + 5 = 20 in three small steps. A wrong attempt shows a hint first; the worked explanation appears only after a correct response.";
    }
}
