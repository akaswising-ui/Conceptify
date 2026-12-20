const splitChars = (value) => Array.from(value);
const latin26 = splitChars('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
const latinCourse = (name, note, additions = [], extras = []) => ({
  scriptName: name,
  scriptType: 'Alphabet',
  direction: 'ltr',
  note,
  groups: [
    { title: 'Core letters', items: latin26 },
    ...(additions.length ? [{ title: 'Language-specific letters', items: additions }] : []),
    ...(extras.length ? [{ title: 'Common letter combinations and marks', items: extras }] : [])
  ]
});
const alphabetCourse = (name, note, items, extras = []) => ({
  scriptName: name,
  scriptType: 'Alphabet',
  direction: 'ltr',
  note,
  groups: [
    { title: 'Alphabet', items },
    ...(extras.length ? [{ title: 'Additional letters and letter groups', items: extras }] : [])
  ]
});
const devanagari = {
  vowels: splitChars('अआइईउऊऋॠऌॡएऐओऔ'),
  consonants: splitChars('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह'),
  signs: splitChars('ािीुूृॄॅेैॉोौंःँ्'),
  extensions: splitChars('क़ख़ग़ज़ड़ढ़फ़य़ळ')
};
const bengali = {
  vowels: splitChars('অআইঈউঊঋএঐওঔ'),
  consonants: splitChars('কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়'),
  signs: splitChars('ািীুূৃেৈোৌংঃঁ্')
};
const gujarati = {
  vowels: splitChars('અઆઇઈઉઊઋએઐઓઔઍઑ'),
  consonants: splitChars('કખગઘઙચછજઝઞટઠડઢણતથદધનપફબભમયરલવશષસહળ'),
  signs: splitChars('ાિીુૂૃેૈોૌંઃઁ્')
};
const telugu = {
  vowels: splitChars('అఆఇఈఉఊఋౠఌౡఎఏఐఒఓఔ'),
  consonants: splitChars('కఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరలవశషసహళక్షఱ'),
  signs: splitChars('ాిీుూృౄెేైొోౌంః్')
};
const tamil = {
  vowels: splitChars('அஆஇஈஉஊஎஏஐஒஓஔ'),
  consonants: splitChars('கஙசஞடணதநபமயரலவழளறன'),
  signs: splitChars('ாிீுூெேைொோௌ்'),
  special: splitChars('ஃ')
};
const devanagariCourse = (note, extra = []) => ({
  scriptName: 'Devanagari',
  scriptType: 'Abugida',
  direction: 'ltr',
  note,
  groups: [
    { title: 'Independent vowels (स्वर)', items: devanagari.vowels },
    { title: 'Consonants (व्यंजन)', items: devanagari.consonants },
    { title: 'Vowel signs and marks (मात्राएँ)', items: devanagari.signs },
    { title: 'Extended letters', items: [...devanagari.extensions, ...extra] }
  ]
});
const commonHanSimplified = splitChars('的一是不了在人有我他这中大来上国个到说们为子和你地出道也时年得就那要下以生会自着去之过家学');
const commonHanTraditional = splitChars('的一是不了在人有我他這中大來上國個到說們為子和你地出道也時年得就那要下以生會自著去之過家學');
const hiragana = splitChars('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん');
const katakana = splitChars('アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン');
const hangulConsonants = splitChars('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ');
const hangulVowels = splitChars('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ');
const hangulSyllableBlocks = Array.from({ length: 0xD7A4 - 0xAC00 }, (_, index) => String.fromCodePoint(0xAC00 + index));
const arabicLetters = splitChars('ابتثجحخدذرزسشصضطظعغفقكلمنهوي');
const hebrewLetters = splitChars('אבגדהוזחטיכלמנסעפצקרשת');
const thaiConsonants = splitChars('กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ');
const thaiVowels = splitChars('ะัาำิีึืุูเแโใไๅ');
const thaiMarks = splitChars('่้๊๋์ํ็');
const latinExtended = {
  spanish: ['Ñ'],
  french: ['À','Â','Æ','Ç','É','È','Ê','Ë','Î','Ï','Ô','Œ','Ù','Û','Ü','Ÿ'],
  german: ['Ä','Ö','Ü','ẞ'],
  italian: ['J','K','W','X','Y'],
  portuguese: ['Á','À','Â','Ã','Ç','É','Ê','Í','Ó','Ô','Õ','Ú'],
  dutch: ['IJ'],
  vietnamese: ['Ă','Â','Đ','Ê','Ô','Ơ','Ư'],
  indonesian: [],
  swahili: [],
  english: [],
  welsh: ['CH','DD','FF','NG','LL','PH','RH','TH'],
  danish: ['Æ','Ø','Å'],
  swedish: ['Å','Ä','Ö'],
  norwegian: ['Æ','Ø','Å'],
  finnish: ['Å','Ä','Ö','Š','Ž'],
  polish: ['Ą','Ć','Ę','Ł','Ń','Ó','Ś','Ź','Ż','CH','CZ','DZ','DŹ','DŻ','RZ','SZ'],
  irish: ['Á','É','Í','Ó','Ú'],
  czech: ['Á','Č','Ď','É','Ě','Í','Ň','Ó','Ř','Š','Ť','Ú','Ů','Ý','Ž','CH'],
  hungarian: ['Á','É','Í','Ó','Ö','Ő','Ú','Ü','Ű','CS','DZ','DZS','GY','LY','NY','SZ','TY','ZS'],
  romanian: ['Ă','Â','Î','Ș','Ț'],
  turkish: ['Ç','Ğ','I','İ','Ö','Ş','Ü']
};
const alphabetStrings = {
  english: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  spanish: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
  french: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  german: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  italian: 'ABCDEFGHILMNOPQRSTUVZ',
  portuguese: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  dutch: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  turkish: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
  vietnamese: 'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY',
  indonesian: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  swahili: 'ABDEFGHIJKLMNOPRSTUVWYZ',
  ukrainian: 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ',
  polish: 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ',
  irish: 'ABCDEFGHILMNOPRSTU',
  danish: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ',
  swedish: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
  norwegian: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ',
  finnish: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
  czech: 'AÁBCČDĎEÉĚFGHCHIÍJKLMNŇOÓPQRŘSŠTŤUÚŮVWXYÝZŽ',
  hungarian: 'AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ',
  romanian: 'AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ'
};
const scriptCurricula = {
  english: latinCourse('Latin alphabet', 'English uses 26 basic letters. Letter names and sounds can change with the word and accent.'),
  spanish: alphabetCourse('Latin alphabet', 'Spanish has 27 letters; Ñ is a distinct letter. Accent marks are taught as spelling patterns.', splitChars(alphabetStrings.spanish), latinExtended.spanish),
  french: latinCourse('Latin alphabet', 'French uses 26 letters; accents and ligatures change spelling and pronunciation but are not separate base letters.', latinExtended.french),
  german: latinCourse('Latin alphabet', 'German uses 26 base letters plus Ä, Ö and Ü. ß is an important additional letter.', latinExtended.german),
  italian: alphabetCourse('Italian alphabet', 'The traditional Italian alphabet has 21 native letters. J, K, W, X and Y occur mostly in foreign words.', splitChars(alphabetStrings.italian), latinExtended.italian),
  portuguese: latinCourse('Latin alphabet', 'Portuguese uses 26 base letters. Diacritics and Ç are included in spelling practice.', latinExtended.portuguese),
  dutch: latinCourse('Latin alphabet', 'Dutch uses 26 letters. IJ is a common digraph and is included as a reading unit.', latinExtended.dutch),
  turkish: alphabetCourse('Turkish Latin alphabet', 'Turkish has 29 letters. Q, W and X are not part of the standard Turkish alphabet.', splitChars(alphabetStrings.turkish)),
  vietnamese: alphabetCourse('Vietnamese Latin alphabet', 'Vietnamese has 29 base letters. Tone marks combine with vowels; practise the six tones as a separate skill.', splitChars(alphabetStrings.vietnamese), ['Sắc ´','Huyền `','Hỏi ̉','Ngã ~','Nặng ̣']),
  indonesian: latinCourse('Latin alphabet', 'Indonesian uses the 26-letter Latin alphabet. Loanwords can introduce less common spelling patterns.'),
  swahili: alphabetCourse('Swahili Latin alphabet', 'The core Swahili alphabet commonly uses 24 letters; C, Q and X occur mainly in borrowed names and words.', splitChars(alphabetStrings.swahili)),
  japanese: {
    scriptName: 'Hiragana, Katakana and Kanji',
    scriptType: 'Mixed writing system',
    direction: 'ltr',
    note: 'Start with the 46 basic Hiragana and 46 basic Katakana. Voiced kana, small kana and Kanji are taught in progressive units; the Kanji inventory is open-ended.',
    groups: [
      { title: 'Hiragana (ひらがな)', items: hiragana },
      { title: 'Katakana (カタカナ)', items: katakana },
      { title: 'Voiced and combination marks', items: splitChars('がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽっゃゅょー') },
      { title: 'Beginner Kanji deck', items: splitChars('日月火水木金土山川人大大小中学先生本語年時') }
    ]
  },
  korean: {
    scriptName: 'Hangul (한글)',
    scriptType: 'Alphabetic syllable blocks',
    direction: 'ltr',
    note: 'Learn 19 basic consonants and 21 vowels, then combine them into syllable blocks. Final consonant batches (받침) have their own lessons; syllables are generated from jamo combinations.',
    groups: [
      { title: 'Basic consonants (자음)', items: hangulConsonants },
      { title: 'Basic vowels (모음)', items: hangulVowels },
      { title: 'Common final consonant clusters', items: splitChars('ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ') },
      { title: 'Common Hangul syllable blocks', items: splitChars('가나다라마바사아자차카타파하강한글한국어') },
      { title: 'All modern Hangul syllable blocks (11,172)', items: hangulSyllableBlocks }
    ]
  },
  chinese: {
    scriptName: 'Simplified Hanzi (简体字)',
    scriptType: 'Logographic writing system',
    direction: 'ltr',
    note: 'Hanzi are not a finite alphabet. This is a beginner character deck; additional characters should be added by HSK/theme packs and reviewed dictionary imports.',
    groups: [
      { title: 'Beginner Hanzi deck', items: commonHanSimplified },
      { title: 'Common components and radicals', items: splitChars('人亻口囗女子宀心忄手扌日月木氵水火灬土山艹言讠贝足辶门') }
    ]
  },
  'chinese-traditional': {
    scriptName: 'Traditional Hanzi (繁體字)',
    scriptType: 'Logographic writing system',
    direction: 'ltr',
    note: 'Traditional Hanzi are not a finite alphabet. This is a beginner character deck; additional characters should be added by TOCFL/theme packs and reviewed dictionary imports.',
    groups: [
      { title: 'Beginner Hanzi deck', items: commonHanTraditional },
      { title: 'Common components and radicals', items: splitChars('人亻口囗女子宀心忄手扌日月木氵水火灬土山艹言貝足辶門') }
    ]
  },
  russian: alphabetCourse('Cyrillic alphabet', 'Russian uses 33 letters, including Ё. Learn the letter names and sounds in context.', splitChars('АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ')),
  ukrainian: alphabetCourse('Ukrainian Cyrillic alphabet', 'Ukrainian has 33 letters. Ґ, Є, І and Ї distinguish it from Russian.', splitChars(alphabetStrings.ukrainian)),
  arabic: {
    scriptName: 'Arabic alphabet (الأبجدية العربية)',
    scriptType: 'Abjad',
    direction: 'rtl',
    note: 'Arabic is written right to left. Letters connect and change shape by position; short vowels are usually written as marks in learning texts.',
    groups: [
      { title: '28 base letters', items: arabicLetters },
      { title: 'Short-vowel and reading marks', items: splitChars('َ ِ ُ ً ٍ ٌ ْ ّ ٰ').filter((item) => item.trim()) }
    ]
  },
  hebrew: {
    scriptName: 'Hebrew alphabet (אָלֶף־בֵּית)',
    scriptType: 'Abjad',
    direction: 'rtl',
    note: 'Hebrew is written right to left. Five letters have special final forms used at the end of a word.',
    groups: [
      { title: '22 base letters', items: hebrewLetters },
      { title: 'Final forms (sofit)', items: splitChars('ךםןףץ') },
      { title: 'Vowel points (niqqud)', items: splitChars('ַ ָ ֶ ֵ ִ ֹ ֻ ְ ּ ־').filter((item) => item.trim()) }
    ]
  },
  bengali: {
    scriptName: 'Bengali script (বাংলা লিপি)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'Learn independent vowels, consonants, vowel signs and conjunct forms. Some conjuncts combine more than one consonant.',
    groups: [
      { title: 'Independent vowels (স্বরবর্ণ)', items: bengali.vowels },
      { title: 'Consonants (ব্যঞ্জনবর্ণ)', items: bengali.consonants },
      { title: 'Vowel signs and marks', items: bengali.signs },
      { title: 'Common conjunct examples', items: splitChars('ক্তক্ষজ্ঞত্রশ্র') }
    ]
  },
  hindi: devanagariCourse('Hindi uses Devanagari. Learn independent vowels, consonants, matras, virama and common nukta letters.'),
  sanskrit: devanagariCourse('Sanskrit uses Devanagari in this course. Vowel length, vocalic R/L and conjunct consonants are important.'),
  marathi: devanagariCourse('Marathi uses Devanagari. The extended set includes ळ and nukta forms used in Marathi spelling.', ['ऴ']),
  tai: {
    scriptName: 'Thai script (อักษรไทย)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'This course teaches Central Thai. Learn consonant classes, vowel forms, tone marks and how vowels can appear before, after, above or below a consonant.',
    groups: [
      { title: '44 consonants (พยัญชนะ)', items: thaiConsonants },
      { title: 'Common vowel forms (สระ)', items: thaiVowels },
      { title: 'Tone and reading marks', items: thaiMarks }
    ]
  },
  tamil: {
    scriptName: 'Tamil script (தமிழ் எழுத்துக்கள்)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'Learn 12 vowels, 18 consonants and the aytham. Vowel signs combine with consonants to form uyirmei syllables.',
    groups: [
      { title: 'Vowels (உயிரெழுத்து)', items: tamil.vowels },
      { title: 'Consonants (மெய்யெழுத்து)', items: tamil.consonants },
      { title: 'Vowel signs (உயிர்க்குறிகள்)', items: tamil.signs },
      { title: 'Aytham', items: tamil.special }
    ]
  },
  telugu: {
    scriptName: 'Telugu script (తెలుగు లిపి)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'Learn vowels, consonants and vowel signs, then practise consonant-vowel combinations and gunింతాలు.',
    groups: [
      { title: 'Vowels (అచ్చులు)', items: telugu.vowels },
      { title: 'Consonants (హల్లులు)', items: telugu.consonants },
      { title: 'Vowel signs and marks', items: telugu.signs }
    ]
  },
  gujarati: {
    scriptName: 'Gujarati script (ગુજરાતી લિપિ)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'Learn independent vowels, consonants, matras and the virama used in conjunct formation.',
    groups: [
      { title: 'Vowels (સ્વર)', items: gujarati.vowels },
      { title: 'Consonants (વ્યંજન)', items: gujarati.consonants },
      { title: 'Vowel signs and marks', items: gujarati.signs }
    ]
  },
  greek: alphabetCourse('Greek alphabet (Ελληνικό αλφάβητο)', 'Greek uses 24 letters. Learn the names, sounds and uppercase/lowercase forms.', splitChars('ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'), splitChars('άέήίόύώϊϋ')),
  polish: alphabetCourse('Polish Latin alphabet', 'Polish has 32 letters with diacritics. Digraphs such as SZ and CZ are taught as reading combinations, not separate alphabet letters.', splitChars('AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ'), ['CH','CZ','DZ','DŹ','DŻ','RZ','SZ']),
  irish: alphabetCourse('Irish Latin alphabet', 'The modern Irish alphabet uses 18 base letters. Acute accents (síneadh fada) mark long vowels.', splitChars('ABCDEFGHILMNOPRSTU'), ['Á','É','Í','Ó','Ú']),
  welsh: alphabetCourse('Welsh alphabet', 'Welsh has 28 alphabet letters; CH, DD, FF, NG, LL, PH, RH and TH are treated as single letters.', ['A','B','C','CH','D','DD','E','F','FF','G','NG','H','I','L','LL','M','N','O','P','PH','R','RH','S','T','TH','U','W','Y']),
  danish: alphabetCourse('Danish alphabet', 'Danish has 29 letters. Æ, Ø and Å come after Z.', splitChars('ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ')),
  swedish: alphabetCourse('Swedish alphabet', 'Swedish has 29 letters. Å, Ä and Ö are separate letters and appear after Z.', splitChars('ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ')),
  norwegian: alphabetCourse('Norwegian alphabet', 'Norwegian has 29 letters. The final letters are Æ, Ø and Å.', splitChars('ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ')),
  finnish: alphabetCourse('Finnish alphabet', 'Finnish uses the 26 basic Latin letters plus Å, Ä and Ö; Š and Ž occur in some names and loanwords.', splitChars('ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'), ['Š','Ž']),
  czech: alphabetCourse('Czech alphabet', 'Czech includes letters with diacritics. CH is traditionally ordered as a separate alphabet unit.', ['A','Á','B','C','Č','D','Ď','E','É','Ě','F','G','H','CH','I','Í','J','K','L','M','N','Ň','O','Ó','P','Q','R','Ř','S','Š','T','Ť','U','Ú','Ů','V','W','X','Y','Ý','Z','Ž']),
  hungarian: alphabetCourse('Hungarian alphabet', 'Hungarian includes digraphs and the trigraph DZS as alphabet letters.', ['A','Á','B','C','CS','D','DZ','DZS','E','É','F','G','GY','H','I','Í','J','K','L','LY','M','N','NY','O','Ó','Ö','Ő','P','Q','R','S','SZ','T','TY','U','Ú','Ü','Ű','V','W','X','Y','Z','ZS']),
  romanian: alphabetCourse('Romanian Latin alphabet', 'Romanian has 31 letters, including Ă, Â, Î, Ș and Ț.', splitChars('AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ')),
  urdu: {
    scriptName: 'Urdu Perso-Arabic script (اردو رسم الخط)',
    scriptType: 'Abjad',
    direction: 'rtl',
    note: 'Urdu is written right to left in a Nastaliq style. Many letters share shapes with Arabic but Urdu adds letters for sounds such as پ، چ، ٹ، ڈ، ڑ، ژ and گ. Letter connections and positional forms are essential.',
    groups: [
      { title: 'Urdu alphabet letters', items: splitChars('ابتپٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیے') },
      { title: 'Short-vowel and reading marks', items: splitChars('َ ِ ُ ً ٍ ٌ ْ ّ').filter((item) => item.trim()) },
      { title: 'Common joined forms to recognise', items: ['لا','کی','کے','یہ','ہے'] }
    ]
  },
  punjabi: {
    scriptName: 'Gurmukhi script (ਗੁਰਮੁਖੀ)',
    scriptType: 'Abugida',
    direction: 'ltr',
    note: 'This Punjabi course uses Gurmukhi. Learn the 35 akhar, vowel signs, addak, bindi and tippi.',
    groups: [
      { title: 'Gurmukhi akhar (ੳ ਤੋਂ ੜ)', items: splitChars('ੳਅੲਸਹਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜ') },
      { title: 'Vowel signs (ਲਗਾਂ ਮਾਤਰਾਂ)', items: splitChars('ਾਿੀੁੂੇੈੋੌ') },
      { title: 'Additional marks', items: splitChars('ਂੰੱ੍ੑ') }
    ]
  }
};
export { scriptCurricula };
export function getScriptCurriculum(languageId) {
  return scriptCurricula[languageId] || scriptCurricula.english;
}
