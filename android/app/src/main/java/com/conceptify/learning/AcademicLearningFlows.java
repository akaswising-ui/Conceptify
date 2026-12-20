package com.conceptify.learning;

final class AcademicLearningFlows {
    static final class Flow {
        final String title;
        final String[] stages;
        final String description;

        Flow(String title, String[] stages, String description) {
            this.title = title;
            this.stages = stages;
            this.description = description;
        }
    }

    private AcademicLearningFlows() { }

    static Flow forSubject(String subject) {
        if ("Mathematics".equals(subject)) {
            return new Flow("Maths · hint-first micro lessons",
                    new String[]{"Understand the question and list known values",
                            "Solve one small step and enter the missing value",
                            "Use a hint after an incorrect attempt",
                            "Check the result using substitution or an inverse operation"},
                    "A large problem is divided into short steps. The next worked explanation appears only after the learner makes a correct attempt.");
        }
        if ("Science".equals(subject) || "Physics".equals(subject)
                || "Chemistry".equals(subject) || "Biology".equals(subject)
                || "Environmental Studies".equals(subject)) {
            return new Flow("Science · concept to evidence",
                    new String[]{"Explain the core concept in simple language",
                            "Connect the idea to a real-life example",
                            "Answer three short concept checks",
                            "Interpret a labelled diagram or experiment",
                            "Review the source and key terms"},
                    "Science lessons should distinguish established facts from examples, and should cite the exact chapter used.");
        }
        if ("Social Science".equals(subject) || "History".equals(subject)
                || "Geography".equals(subject) || "Civics".equals(subject)
                || "Economics".equals(subject) || "Political Science".equals(subject)) {
            return new Flow("Social Science · story, evidence and timeline",
                    new String[]{"Introduce the setting and central question",
                            "Explain events or processes in a clear sequence",
                            "Build a timeline, map or cause-and-effect chain",
                            "Review dates and definitions with flashcards",
                            "Answer a source-based question"},
                    "Historical dates, geography facts and constitutional terms must be linked to an approved source passage.");
        }
        if ("English".equals(subject) || "Hindi".equals(subject)
                || "Sanskrit".equals(subject) || "Urdu".equals(subject)) {
            return new Flow("Languages · read, practise and write",
                    new String[]{"Learn one grammar or vocabulary concept",
                            "Practise a short grammar drill",
                            "Read a passage and answer comprehension questions",
                            "Write a paragraph, letter or short response",
                            "Review spelling, matras, punctuation and meaning"},
                    "Automatic checks can normalise text and detect selected formatting issues, but teacher/editor review is still needed for spelling and grammar quality.");
        }
        return new Flow("Subject learning · understand and apply",
                new String[]{"Introduce the topic and learning goal",
                        "Explain the concept with a worked example",
                        "Practise one micro-skill",
                        "Answer a short quiz",
                        "Apply the idea in a small task"},
                "The lesson template is generated from approved topic material. It does not invent board-specific syllabus coverage.");
    }
}
