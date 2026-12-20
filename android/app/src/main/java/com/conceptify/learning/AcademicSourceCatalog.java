package com.conceptify.learning;

import java.util.ArrayList;
import java.util.List;

final class AcademicSourceCatalog {
    static final String CURRENT_ACADEMIC_YEAR = "2026-27";

    static final class Board {
        final String id;
        final String name;
        final String shortName;

        Board(String id, String name, String shortName) {
            this.id = id;
            this.name = name;
            this.shortName = shortName;
        }
    }

    static final class OfficialSource {
        final String id;
        final String boardId;
        final String boardName;
        final String title;
        final String description;
        final String url;
        final String coverage;
        final String editionLabel;
        final String accessPolicy;

        OfficialSource(String id, String boardId, String boardName, String title,
                       String description, String url, String coverage,
                       String editionLabel, String accessPolicy) {
            this.id = id;
            this.boardId = boardId;
            this.boardName = boardName;
            this.title = title;
            this.description = description;
            this.url = url;
            this.coverage = coverage;
            this.editionLabel = editionLabel;
            this.accessPolicy = accessPolicy;
        }
    }

    private static final Board[] BOARDS = {
            new Board("cbse", "CBSE", "CBSE"),
            new Board("icse", "ICSE", "CISCE"),
            new Board("isc", "ISC", "CISCE"),
            new Board("hbse", "Haryana Board (HBSE)", "HBSE"),
            new Board("upmsp", "UP Board (UPMSP)", "UPMSP"),
            new Board("maharashtra", "Maharashtra State Board", "Balbharati"),
            new Board("rbse", "Rajasthan Board (RBSE)", "RBSE"),
            new Board("other", "Other State Board", "State Board")
    };

    private static final String[] CLASSES = {
            "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6",
            "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"
    };

    private static final String[] MEDIUMS = {
            "English", "Hindi", "Urdu", "Marathi", "Bengali", "Punjabi",
            "Gujarati", "Tamil", "Telugu", "Kannada", "Malayalam", "Odia",
            "Assamese", "Sanskrit", "Other"
    };

    private static final String[] SUBJECTS = {
            "Mathematics", "Science", "Physics", "Chemistry", "Biology",
            "Social Science", "History", "Geography", "Civics", "Economics",
            "English", "Hindi", "Sanskrit", "Urdu", "Computer Science",
            "Accountancy", "Business Studies", "Political Science", "Psychology",
            "Sociology", "Physical Education", "Environmental Studies",
            "Computer Applications", "Information Technology", "Home Science",
            "Art Education", "Painting", "Vocational Education", "Retail",
            "Agriculture", "Entrepreneurship", "Music", "Statistics",
            "Legal Studies", "Applied Mathematics", "Other"
    };

    private static final String[] YEARS = {
            "2026-27", "2025-26", "2024-25", "2023-24", "2022-23"
    };

    private static final OfficialSource[] SOURCES = {
            new OfficialSource("ncert-textbooks", "cbse", "NCERT",
                    "NCERT Textbooks (Classes I-XII)",
                    "Official Hindi, English and Urdu textbook portal. Open the original NCERT page to select class, subject and book.",
                    "https://ncert.nic.in/textbook.php",
                    "Classes 1-12 · Hindi, English and Urdu textbook portal",
                    "Check the edition printed inside each book",
                    "EXTERNAL_LINK_ONLY_UNLESS_WRITTEN_PERMISSION"),
            new OfficialSource("ncert-catalogue-2026-27", "cbse", "NCERT",
                    "NCERT Textbook Catalogue 2026-27",
                    "Official publication catalogue for current NCERT textbooks. Verify each book's edition and the applicable terms before using it in a course.",
                    "https://www.ncert.nic.in/list-publication.php?ln=en",
                    "Catalogue of NCERT Textbooks 2026-27 · classes and subjects vary",
                    "Academic year 2026-27",
                    "EXTERNAL_LINK_ONLY_UNLESS_WRITTEN_PERMISSION"),
            new OfficialSource("epathshala", "cbse", "NCERT / ePathshala",
                    "ePathshala digital learning resources",
                    "NCERT and CIET e-resources including eBooks and supporting audio/video materials.",
                    "https://www.ciet.ncert.gov.in/initiative/epathshala",
                    "eBooks and digital learning resources",
                    "Check each resource's publication date",
                    "EXTERNAL_LINK_ONLY_UNLESS_WRITTEN_PERMISSION"),
            new OfficialSource("cbse-curriculum", "cbse", "CBSE",
                    "CBSE Curriculum 2026-27",
                    "Official curriculum portal. The page includes Secondary Curriculum Part I for Class IX, Class X and the XI-XII curriculum area.",
                    "https://cbseacademic.nic.in/curriculum_2027.html",
                    "Curriculum 2026-27 · verify the class and subject document before use",
                    "Academic year 2026-27",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("cisce-publications", "icse", "CISCE",
                    "CISCE Publications and Resources",
                    "Official syllabuses, prescribed texts, regulations, specimen papers and curriculum resources for ICSE and school stages.",
                    "https://cisce.org/publications/",
                    "ICSE Class X, ISC Class XII, vocational and pre-school to Class VIII resources",
                    "Check examination year printed on each syllabus",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("cisce-publications-isc", "isc", "CISCE",
                    "CISCE Publications and Resources",
                    "Official ISC regulations, syllabuses and subject resources.",
                    "https://cisce.org/publications/",
                    "ISC Class XII · check examination year and subject",
                    "Check examination year printed on each syllabus",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("hbse-student", "hbse", "Board of School Education Haryana",
                    "HBSE Student Corner and E-Books",
                    "Official student resources, E-Books, academic cell and question-paper design links.",
                    "https://bseh.org.in/student-corner-base",
                    "Board student resources · classes and subjects vary by publication",
                    "Open the page and verify the session shown on each document",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("hbse-class-9", "hbse", "Board of School Education Haryana",
                    "HBSE Class IX Syllabus and Question Paper Design",
                    "Official Class IX syllabus and question-paper-design page.",
                    "https://bseh.org.in/syllabus-qpd-9th-2026",
                    "Class 9 · Academic Session 2026-27",
                    "Academic year 2026-27",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("hbse-class-10", "hbse", "Board of School Education Haryana",
                    "HBSE Class X Syllabus and Question Paper Design",
                    "Official Class X subject syllabus and question-paper-design page.",
                    "https://bseh.org.in/syllabusqpd10th2026",
                    "Class 10 · Academic Session 2026-27",
                    "Academic year 2026-27",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("hbse-class-11", "hbse", "Board of School Education Haryana",
                    "HBSE Class XI Syllabus and Question Paper Design",
                    "Official Class XI subject syllabus and question-paper-design page.",
                    "https://bseh.org.in/syllabus-class-11th-for-session-2026",
                    "Class 11 · Academic Session 2026-27",
                    "Academic year 2026-27",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("hbse-class-12", "hbse", "Board of School Education Haryana",
                    "HBSE Class XII Syllabus and Question Paper Design",
                    "Official Class XII subject syllabus and question-paper-design page.",
                    "https://bseh.org.in/syllabusclass12thforsession2026",
                    "Class 12 · Academic Session 2026-27",
                    "Academic year 2026-27",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("upmsp-syllabus", "upmsp", "Uttar Pradesh Madhyamik Shiksha Parishad",
                    "UPMSP Board Syllabus",
                    "Official board syllabus index. Confirm session, class and subject on the official page.",
                    "https://upmsp.edu.in/Board_Syllabus.aspx",
                    "Board syllabus index · class and session shown on the portal",
                    "Check the session displayed on the official document",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("balbharati-books", "maharashtra", "Maharashtra State Bureau of Textbook Production",
                    "eBalbharati Online Textbooks and Licensing",
                    "Official e-books library for Balbharati textbooks. The portal also provides a process for licensing use of textbook content.",
                    "https://ebalbharati.in/main/publicHome.aspx",
                    "State textbooks · classes, subjects and language media vary by book",
                    "Portal advertises 2026-27 academic-year material; verify individual book edition",
                    "EXTERNAL_LINK_ONLY_UNLESS_WRITTEN_PERMISSION"),
            new OfficialSource("rbse-curriculum", "rbse", "Board of Secondary Education Rajasthan",
                    "RBSE Curriculum, Books and Model Questions",
                    "Official RBSE contents page linking curriculum years, books, old papers and model questions.",
                    "https://rajeduboard.rajasthan.gov.in/contents.htm",
                    "Curriculum index includes 2026-27; verify class and subject document",
                    "Academic year 2026-27 listed on official contents page",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK"),
            new OfficialSource("scert-haryana", "hbse", "SCERT Haryana",
                    "SCERT Haryana",
                    "State Council for Educational Research and Training portal. Verify the current class, medium and publication date.",
                    "https://scertharyana.gov.in/",
                    "Haryana school curriculum and academic resources; verify current coverage",
                    "Check publication date on each resource",
                    "OFFICIAL_SOURCE_LINK_AND_PERMISSION_CHECK")
    };

    private AcademicSourceCatalog() { }

    static int boardCount() { return BOARDS.length; }

    static Board boardAt(int index) {
        return BOARDS[Math.max(0, Math.min(index, BOARDS.length - 1))];
    }

    static Board boardById(String id) {
        if (id != null) {
            for (Board board : BOARDS) if (board.id.equals(id)) return board;
        }
        return BOARDS[0];
    }

    static String boardId(String name) {
        if (name != null) {
            for (Board board : BOARDS) {
                if (board.name.equalsIgnoreCase(name) || board.shortName.equalsIgnoreCase(name)
                        || board.id.equalsIgnoreCase(name)) return board.id;
                if ("CBSE".equalsIgnoreCase(name) && "cbse".equals(board.id)) return board.id;
                if ("ICSE".equalsIgnoreCase(name) && "icse".equals(board.id)) return board.id;
                if ("ISC".equalsIgnoreCase(name) && "isc".equals(board.id)) return board.id;
                if (("HBSE".equalsIgnoreCase(name) || "Haryana Board".equalsIgnoreCase(name))
                        && "hbse".equals(board.id)) return board.id;
                if (("UP Board".equalsIgnoreCase(name) || "UPMSP".equalsIgnoreCase(name))
                        && "upmsp".equals(board.id)) return board.id;
                if (name.toLowerCase(java.util.Locale.ROOT).contains("maharashtra")
                        && "maharashtra".equals(board.id)) return board.id;
                if (name.toLowerCase(java.util.Locale.ROOT).contains("rajasthan")
                        && "rbse".equals(board.id)) return board.id;
            }
        }
        return "other";
    }

    static String[] boardNames() {
        String[] result = new String[BOARDS.length];
        for (int index = 0; index < BOARDS.length; index++) result[index] = BOARDS[index].name;
        return result;
    }

    static String[] classes() { return CLASSES.clone(); }
    static String[] mediums() { return MEDIUMS.clone(); }
    static String[] subjects() { return SUBJECTS.clone(); }
    static String[] academicYears() { return YEARS.clone(); }

    static OfficialSource[] allSources() { return SOURCES.clone(); }

    static OfficialSource[] sourcesForBoard(String boardId) {
        List<OfficialSource> result = new ArrayList<>();
        for (OfficialSource source : SOURCES) {
            boolean genericTextbook = "ncert-textbooks".equals(source.id)
                    || "ncert-catalogue-2026-27".equals(source.id)
                    || "epathshala".equals(source.id);
            boolean ciscePath = ("icse".equals(boardId) || "isc".equals(boardId))
                    && source.id.startsWith("cisce");
            if (source.boardId.equals(boardId) || genericTextbook || ciscePath) {
                result.add(source);
            }
        }
        return result.toArray(new OfficialSource[0]);
    }

    static OfficialSource sourceById(String sourceId) {
        for (OfficialSource source : SOURCES) {
            if (source.id.equals(sourceId)) return source;
        }
        return null;
    }

    static String[] chaptersFor(String subject) {
        switch (subject) {
            case "Mathematics":
                return new String[]{"Number Systems", "Fractions and Decimals", "Ratio and Proportion",
                        "Algebra", "Geometry", "Mensuration", "Data Handling"};
            case "Science":
                return new String[]{"Food and Nutrition", "Materials", "Living Organisms",
                        "Motion and Measurement", "Light and Sound", "Electricity", "Environment"};
            case "Physics":
                return new String[]{"Motion", "Force and Laws of Motion", "Work and Energy",
                        "Light", "Sound", "Electricity", "Magnetism"};
            case "Chemistry":
                return new String[]{"Matter and Its Nature", "Atoms and Molecules",
                        "Elements and Compounds", "Chemical Reactions", "Acids and Bases"};
            case "Biology":
                return new String[]{"Cell Structure", "Life Processes", "Plant Tissues",
                        "Human Body Systems", "Reproduction", "Ecology"};
            case "Social Science":
                return new String[]{"History", "Geography", "Civics and Government",
                        "Economics", "Resources and Development"};
            case "History":
                return new String[]{"Sources of History", "Early Societies", "Empires and Kingdoms",
                        "Medieval Societies", "Colonialism", "National Movement"};
            case "Geography":
                return new String[]{"Earth and Maps", "Landforms", "Climate", "Resources",
                        "Population", "Environment"};
            case "Civics":
            case "Political Science":
                return new String[]{"Constitution", "Government", "Democracy",
                        "Rights and Duties", "Local Government"};
            case "Economics":
            case "Business Studies":
            case "Accountancy":
                return new String[]{"Basic Concepts", "Production and Markets",
                        "Money and Banking", "Public Finance", "Business Organisation"};
            case "English":
                return new String[]{"Reading Comprehension", "Parts of Speech", "Tenses",
                        "Writing Skills", "Literature and Expression"};
            case "Hindi":
                return new String[]{"संज्ञा और सर्वनाम", "क्रिया और काल", "अपठित गद्यांश",
                        "लेखन कौशल", "साहित्य और अभिव्यक्ति"};
            case "Sanskrit":
                return new String[]{"शब्दरूप", "धातुरूप", "सन्धि", "समास", "पठन और अनुवाद"};
            case "Computer Science":
                return new String[]{"Algorithms", "Data and Variables", "Conditions",
                        "Loops", "Functions", "Digital Safety"};
            case "Environmental Studies":
                return new String[]{"Living Things", "Our Environment", "Water",
                        "Food and Shelter", "People and Places"};
            default:
                return new String[]{"Introduction", "Key Concepts", "Worked Examples",
                        "Applications", "Revision"};
        }
    }

    static String subjectGroup(String subject) {
        if ("Mathematics".equals(subject) || "Applied Mathematics".equals(subject)
                || "Statistics".equals(subject)) return "MATHEMATICS";
        if ("Science".equals(subject) || "Physics".equals(subject) || "Chemistry".equals(subject)
                || "Biology".equals(subject) || "Environmental Studies".equals(subject)) return "SCIENCE";
        if ("Social Science".equals(subject) || "History".equals(subject) || "Geography".equals(subject)
                || "Civics".equals(subject) || "Economics".equals(subject)
                || "Political Science".equals(subject)) return "SOCIAL SCIENCE";
        if ("English".equals(subject) || "Hindi".equals(subject) || "Sanskrit".equals(subject)
                || "Urdu".equals(subject)) return "LANGUAGE";
        return "ACADEMIC SUBJECT";
    }

    static String recommendedMedium(String boardId) {
        if ("maharashtra".equals(boardId)) return "Marathi";
        return "English";
    }
}
