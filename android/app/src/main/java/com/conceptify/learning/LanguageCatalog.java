package com.conceptify.learning;

final class LanguageCatalog {
    static final class Language {
        final String code;
        final String name;
        final String kind;
        final String script;
        final String sampleCharacters;
        final boolean dedicatedScriptTrainer;

        Language(String code, String name, String kind, String script,
                 String sampleCharacters, boolean dedicatedScriptTrainer) {
            this.code = code;
            this.name = name;
            this.kind = kind;
            this.script = script;
            this.sampleCharacters = sampleCharacters;
            this.dedicatedScriptTrainer = dedicatedScriptTrainer;
        }
    }

    private static final Language[] LANGUAGES = {
            new Language("ar", "Arabic", "Natural language", "Arabic abjad",
                    "ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي", true),
            new Language("zh", "Chinese (Mandarin)", "Natural language", "Chinese characters (Hanzi)",
                    "一 二 三 人 口 日 月 水 火 山 木 中 大", true),
            new Language("cs", "Czech", "Natural language", "Latin alphabet with diacritics",
                    "A Á B C Č D Ď E É Ě F G H Ch I Í J K L M N Ň O Ó P Q R Ř S Š T Ť U Ú Ů V W X Y Ý Z Ž", false),
            new Language("da", "Danish", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Æ Ø Å", false),
            new Language("nl", "Dutch", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z", false),
            new Language("eo", "Esperanto", "Constructed language", "Latin alphabet with Esperanto letters",
                    "A B C Ĉ D E F G Ĝ H Ĥ I J Ĵ K L M N O P R S Ŝ T U Ŭ V Z", false),
            new Language("fi", "Finnish", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P R S T U V W X Y Z Å Ä Ö", false),
            new Language("fr", "French", "Natural language", "Latin alphabet with accents",
                    "A À Â B C Ç D E É È Ê Ë F G H I Î Ï J K L M N O Ô P Q R S T U Ù Û Ü V W X Y Z", false),
            new Language("de", "German", "Natural language", "Latin alphabet",
                    "A Ä B C D E F G H I J K L M N O Ö P Q R S ß T U Ü V W X Y Z", false),
            new Language("el", "Greek", "Natural language", "Greek alphabet",
                    "Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω", true),
            new Language("ht", "Haitian Creole", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P R S T U V W Y Z", false),
            new Language("haw", "Hawaiian", "Natural language", "Latin alphabet with ʻokina and kahakō",
                    "A E I O U H K L M N P W ʻ Ā Ē Ī Ō Ū", false),
            new Language("he", "Hebrew", "Natural language", "Hebrew abjad",
                    "א ב ג ד ה ו ז ח ט י כ ל מ נ ס ע פ צ ק ר ש ת", true),
            new Language("hv", "High Valyrian", "Fictional language", "Latin transcription",
                    "A B D E G H I J K L M N O Q R S T U V Y Z", false),
            new Language("hi", "Hindi", "Natural language", "Devanagari abugida",
                    "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ट ठ ड ढ त थ द ध न प फ ब भ म य र ल व श ष स ह", true),
            new Language("hu", "Hungarian", "Natural language", "Latin alphabet with diacritics",
                    "A Á B C D E É F G H I Í J K L M N O Ó Ö Ő P Q R S T U Ú Ü Ű V W X Y Z", false),
            new Language("id", "Indonesian", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z", false),
            new Language("ga", "Irish", "Natural language", "Latin alphabet",
                    "A Á B C D E É F G H I Í L M N O Ó P R S T U Ú", false),
            new Language("it", "Italian", "Natural language", "Latin alphabet",
                    "A B C D E F G H I L M N O P Q R S T U V Z", false),
            new Language("ja", "Japanese", "Natural language", "Hiragana, Katakana and Kanji",
                    "あ い う え お か き く け こ さ し す せ そ\nア イ ウ エ オ カ キ ク ケ コ サ シ ス セ ソ\n日 月 火 水 木 金 土 人 山 川", true),
            new Language("tlh", "Klingon", "Fictional language", "Latin transcription; pIqaD script also exists",
                    "a b ch D e gh H I j l m n ng o p q Q r S t tlh u v w y '", false),
            new Language("ko", "Korean", "Natural language", "Hangul",
                    "ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ\nㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ", true),
            new Language("la", "Latin", "Classical language", "Latin alphabet",
                    "A B C D E F G H I K L M N O P Q R S T V X Y Z", false),
            new Language("nv", "Navajo", "Natural language", "Latin alphabet with tone and nasal marks",
                    "A Á B C Ch D Dl Dz E É G Gh H I Í J K Kʼ L Ł M N O Ó S Sh T Tʼ Ts W X Y Z", false),
            new Language("no", "Norwegian", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Æ Ø Å", false),
            new Language("pl", "Polish", "Natural language", "Latin alphabet with diacritics",
                    "A Ą B C Ć D E Ę F G H I J K L Ł M N Ń O Ó P R S Ś T U W Y Z Ź Ż", false),
            new Language("pt", "Portuguese", "Natural language", "Latin alphabet with accents",
                    "A Á Â Ã B C Ç D E É Ê F G H I Í J K L M N O Ó Ô Õ P Q R S T U Ú Ü V W X Y Z", false),
            new Language("ro", "Romanian", "Natural language", "Latin alphabet with diacritics",
                    "A Ă Â B C D E F G H I Î J K L M N O P Q R S Ș T Ț U V W X Y Z", false),
            new Language("ru", "Russian", "Natural language", "Cyrillic alphabet",
                    "А Б В Г Д Е Ё Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я", true),
            new Language("gd", "Scottish Gaelic", "Natural language", "Latin alphabet",
                    "A À B C D E È F G H I Ì L M N O Ò P R S T U Ù", false),
            new Language("es", "Spanish", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N Ñ O P Q R S T U V W X Y Z", false),
            new Language("sw", "Swahili", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P R S T U V W Y Z", false),
            new Language("sv", "Swedish", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Å Ä Ö", false),
            new Language("tr", "Turkish", "Natural language", "Latin alphabet with Turkish letters",
                    "A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z", false),
            new Language("uk", "Ukrainian", "Natural language", "Cyrillic alphabet",
                    "А Б В Г Ґ Д Е Є Ж З И І Ї Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ь Ю Я", true),
            new Language("vi", "Vietnamese", "Natural language", "Latin alphabet with tone marks",
                    "A Ă Â B C D Đ E Ê G H I K L M N O Ô Ơ P Q R S T U Ư V X Y", false),
            new Language("cy", "Welsh", "Natural language", "Latin alphabet and Welsh digraphs",
                    "A B C Ch D Dd E F Ff G Ng H I L Ll M N O P Ph R Rh S T Th U W Y", false),
            new Language("yi", "Yiddish", "Natural language", "Hebrew alphabet",
                    "א ב ג ד ה ו ז ח ט י כ ל מ נ ס ע פ צ ק ר ש ת", true),
            new Language("zu", "Zulu (isiZulu)", "Natural language", "Latin alphabet",
                    "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z", false)
    };

    static final String[] SECTION_TITLES = {
            "A1 · Beginner", "A2 · Elementary", "B1 · Intermediate", "B2 · Upper-intermediate"
    };

    private static final String[][] UNIT_TITLES = {
            {"First conversations", "People and family", "Food and everyday needs", "Places and directions"},
            {"Daily routines", "Travel and transport", "Shopping and services", "Plans and appointments"},
            {"Stories and experiences", "Opinions and reasons", "Study and work", "News and culture"},
            {"Debate and nuance", "Formal communication", "Complex texts", "Idioms and register"}
    };

    private static final String[][] UNIT_DESCRIPTIONS = {
            {"Greetings, introductions and simple questions.", "Describe people, relationships and familiar objects.", "Handle basic meals, requests and everyday exchanges.", "Name familiar places and ask for simple directions."},
            {"Talk about habits, schedules and past activities.", "Plan journeys and understand common transport situations.", "Compare items, ask prices and make service requests.", "Discuss future plans and arrange appointments."},
            {"Retell events and explain what happened.", "State a view and support it with clear reasons.", "Discuss learning, work and practical responsibilities.", "Understand general media, traditions and cultural topics."},
            {"Express qualified opinions and compare complex ideas.", "Use appropriate language in formal situations.", "Read and discuss longer, more demanding texts.", "Recognise idioms, register and subtle meaning differences."}
    };

    private LanguageCatalog() { }

    static int size() { return LANGUAGES.length; }

    static Language at(int index) {
        return LANGUAGES[Math.max(0, Math.min(index, LANGUAGES.length - 1))];
    }

    static Language byCode(String code) {
        if (code != null) {
            for (Language language : LANGUAGES) {
                if (language.code.equals(code)) return language;
            }
        }
        return byCode("zh");
    }

    static int indexOf(String code) {
        for (int index = 0; index < LANGUAGES.length; index++) {
            if (LANGUAGES[index].code.equals(code)) return index;
        }
        return 1;
    }

    static String[] names() {
        String[] result = new String[LANGUAGES.length];
        for (int index = 0; index < LANGUAGES.length; index++) result[index] = LANGUAGES[index].name;
        return result;
    }

    static String[] unitTitles(int section) {
        return UNIT_TITLES[Math.max(0, Math.min(section, UNIT_TITLES.length - 1))].clone();
    }

    static String unitDescription(int section, int unit) {
        int safeSection = Math.max(0, Math.min(section, UNIT_DESCRIPTIONS.length - 1));
        int safeUnit = Math.max(0, Math.min(unit, UNIT_DESCRIPTIONS[safeSection].length - 1));
        return UNIT_DESCRIPTIONS[safeSection][safeUnit];
    }

    static String unitId(String code, int section, int unit) {
        return code + "-s" + section + "-u" + unit;
    }
}
