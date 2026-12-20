export const extendedLanguageTracks = [
  { id: 'german', name: 'German', level: 'A1', native: 'Deutsch', tone: 'blue', description: 'German greetings, everyday words and beginner sentence patterns.' },
  { id: 'italian', name: 'Italian', level: 'A1', native: 'Italiano', tone: 'green', description: 'Italian vocabulary, useful phrases and simple sentences.' },
  { id: 'portuguese', name: 'Portuguese', level: 'A1', native: 'Português', tone: 'green', description: 'Portuguese greetings, pronunciation and everyday expressions.' },
  { id: 'russian', name: 'Russian', level: 'A1', native: 'Русский', tone: 'violet', description: 'Cyrillic reading, Russian vocabulary and basic phrases.' },
  { id: 'arabic', name: 'Arabic', level: 'Starter', native: 'العربية', tone: 'amber', description: 'Arabic script, greetings and essential everyday vocabulary.' },
  { id: 'dutch', name: 'Dutch', level: 'A1', native: 'Nederlands', tone: 'blue', description: 'Dutch greetings, common words and simple sentence patterns.' },
  { id: 'turkish', name: 'Turkish', level: 'A1', native: 'Türkçe', tone: 'rose', description: 'Turkish vocabulary, useful phrases and sentence practice.' },
  { id: 'greek', name: 'Greek', level: 'A1', native: 'Ελληνικά', tone: 'blue', description: 'Greek alphabet, greetings and beginner expressions.' },
  { id: 'hebrew', name: 'Hebrew', level: 'Starter', native: 'עברית', tone: 'violet', description: 'Hebrew script, useful vocabulary and everyday phrases.' },
  { id: 'vietnamese', name: 'Vietnamese', level: 'Starter', native: 'Tiếng Việt', tone: 'green', description: 'Vietnamese tones, greetings and essential vocabulary.' },
  { id: 'indonesian', name: 'Indonesian', level: 'Starter', native: 'Bahasa Indonesia', tone: 'rose', description: 'Indonesian everyday words, greetings and simple sentences.' },
  { id: 'swahili', name: 'Swahili', level: 'Starter', native: 'Kiswahili', tone: 'green', description: 'Swahili greetings, useful vocabulary and daily expressions.' },
  { id: 'ukrainian', name: 'Ukrainian', level: 'Starter', native: 'Українська', tone: 'blue', description: 'Ukrainian Cyrillic, greetings and common phrases.' },
  { id: 'polish', name: 'Polish', level: 'A1', native: 'Polski', tone: 'rose', description: 'Polish pronunciation, vocabulary and useful expressions.' },
  { id: 'irish', name: 'Irish', level: 'Starter', native: 'Gaeilge', tone: 'green', description: 'Irish greetings, basic vocabulary and simple phrases.' },
  { id: 'welsh', name: 'Welsh', level: 'Starter', native: 'Cymraeg', tone: 'blue', description: 'Welsh greetings, everyday vocabulary and sentence patterns.' },
  { id: 'danish', name: 'Danish', level: 'A1', native: 'Dansk', tone: 'rose', description: 'Danish greetings, pronunciation and beginner vocabulary.' },
  { id: 'swedish', name: 'Swedish', level: 'A1', native: 'Svenska', tone: 'blue', description: 'Swedish everyday words, greetings and simple sentences.' },
  { id: 'norwegian', name: 'Norwegian', level: 'A1', native: 'Norsk', tone: 'blue', description: 'Norwegian greetings, vocabulary and useful phrases.' },
  { id: 'finnish', name: 'Finnish', level: 'Starter', native: 'Suomi', tone: 'violet', description: 'Finnish pronunciation, common words and daily expressions.' },
  { id: 'czech', name: 'Czech', level: 'Starter', native: 'Čeština', tone: 'rose', description: 'Czech greetings, vocabulary and simple sentence practice.' },
  { id: 'hungarian', name: 'Hungarian', level: 'Starter', native: 'Magyar', tone: 'green', description: 'Hungarian greetings, everyday vocabulary and phrases.' },
  { id: 'romanian', name: 'Romanian', level: 'A1', native: 'Română', tone: 'blue', description: 'Romanian vocabulary, greetings and beginner sentences.' },
  { id: 'tamil', name: 'Tamil', level: 'Starter', native: 'தமிழ்', tone: 'amber', description: 'Tamil script, greetings and spoken everyday vocabulary.' },
  { id: 'telugu', name: 'Telugu', level: 'Starter', native: 'తెలుగు', tone: 'green', description: 'Telugu script, greetings and everyday sentence patterns.' },
  { id: 'gujarati', name: 'Gujarati', level: 'Starter', native: 'ગુજરાતી', tone: 'amber', description: 'Gujarati script, useful words and beginner phrases.' },
  { id: 'punjabi', name: 'Punjabi', level: 'Starter', native: 'ਪੰਜਾਬੀ', tone: 'green', description: 'Punjabi Gurmukhi, greetings and daily vocabulary.' }
];

export const extendedLanguageSeeds = {
  german: { locale: 'de-DE', phrases: [
    { native: 'Hallo', roman: 'hallo', meaning: 'Hello' },
    { native: 'Danke', roman: 'danke', meaning: 'Thank you' },
    { native: 'Wasser', roman: 'wasser', meaning: 'Water' },
    { native: 'Guten Morgen', roman: 'guten morgen', meaning: 'Good morning' }
  ], sentence: { native: 'Ich lerne.', roman: 'ich lerne', meaning: 'I am learning' } },
  italian: { locale: 'it-IT', phrases: [
    { native: 'Ciao', roman: 'chao', meaning: 'Hello' },
    { native: 'Grazie', roman: 'gratsie', meaning: 'Thank you' },
    { native: 'Acqua', roman: 'akkwa', meaning: 'Water' },
    { native: 'Buongiorno', roman: 'bwonjorno', meaning: 'Good morning' }
  ], sentence: { native: 'Sto imparando.', roman: 'sto imparando', meaning: 'I am learning' } },
  portuguese: { locale: 'pt-BR', phrases: [
    { native: 'Olá', roman: 'ola', meaning: 'Hello' },
    { native: 'Obrigado', roman: 'obrigado', meaning: 'Thank you' },
    { native: 'Água', roman: 'agua', meaning: 'Water' },
    { native: 'Bom dia', roman: 'bom dia', meaning: 'Good morning' }
  ], sentence: { native: 'Estou aprendendo.', roman: 'estou aprendendo', meaning: 'I am learning' } },
  russian: { locale: 'ru-RU', phrases: [
    { native: 'Привет', roman: 'privet', meaning: 'Hello' },
    { native: 'Спасибо', roman: 'spasibo', meaning: 'Thank you' },
    { native: 'Вода', roman: 'voda', meaning: 'Water' },
    { native: 'Доброе утро', roman: 'dobroye utro', meaning: 'Good morning' }
  ], sentence: { native: 'Я учусь.', roman: 'ya uchus', meaning: 'I am learning' } },
  arabic: { locale: 'ar-SA', phrases: [
    { native: 'مرحبا', roman: 'marhaban', meaning: 'Hello' },
    { native: 'شكراً', roman: 'shukran', meaning: 'Thank you' },
    { native: 'ماء', roman: 'maa', meaning: 'Water' },
    { native: 'صباح الخير', roman: 'sabah al-khayr', meaning: 'Good morning' }
  ], sentence: { native: 'أنا أتعلم.', roman: 'ana ataallam', meaning: 'I am learning' } },
  dutch: { locale: 'nl-NL', phrases: [
    { native: 'Hallo', roman: 'hallo', meaning: 'Hello' },
    { native: 'Dank je', roman: 'dank yuh', meaning: 'Thank you' },
    { native: 'Water', roman: 'water', meaning: 'Water' },
    { native: 'Goedemorgen', roman: 'khooduh-morkhun', meaning: 'Good morning' }
  ], sentence: { native: 'Ik ben aan het leren.', roman: 'ik ben aan het leren', meaning: 'I am learning' } },
  turkish: { locale: 'tr-TR', phrases: [
    { native: 'Merhaba', roman: 'merhaba', meaning: 'Hello' },
    { native: 'Teşekkürler', roman: 'teshekkurler', meaning: 'Thank you' },
    { native: 'Su', roman: 'su', meaning: 'Water' },
    { native: 'Günaydın', roman: 'gunaydin', meaning: 'Good morning' }
  ], sentence: { native: 'Öğreniyorum.', roman: 'ogreniyorum', meaning: 'I am learning' } },
  greek: { locale: 'el-GR', phrases: [
    { native: 'Γεια σου', roman: 'ya su', meaning: 'Hello' },
    { native: 'Ευχαριστώ', roman: 'efharisto', meaning: 'Thank you' },
    { native: 'Νερό', roman: 'nero', meaning: 'Water' },
    { native: 'Καλημέρα', roman: 'kalimera', meaning: 'Good morning' }
  ], sentence: { native: 'Μαθαίνω.', roman: 'matheno', meaning: 'I am learning' } },
  hebrew: { locale: 'he-IL', phrases: [
    { native: 'שלום', roman: 'shalom', meaning: 'Hello' },
    { native: 'תודה', roman: 'toda', meaning: 'Thank you' },
    { native: 'מים', roman: 'mayim', meaning: 'Water' },
    { native: 'בוקר טוב', roman: 'boker tov', meaning: 'Good morning' }
  ], sentence: { native: 'אני לומד.', roman: 'ani lomed', meaning: 'I am learning' } },
  vietnamese: { locale: 'vi-VN', phrases: [
    { native: 'Xin chào', roman: 'xin chao', meaning: 'Hello' },
    { native: 'Cảm ơn', roman: 'kam un', meaning: 'Thank you' },
    { native: 'Nước', roman: 'nuoc', meaning: 'Water' },
    { native: 'Chào buổi sáng', roman: 'chao buoi sang', meaning: 'Good morning' }
  ], sentence: { native: 'Tôi đang học.', roman: 'toi dang hoc', meaning: 'I am learning' } },
  indonesian: { locale: 'id-ID', phrases: [
    { native: 'Halo', roman: 'halo', meaning: 'Hello' },
    { native: 'Terima kasih', roman: 'terima kasih', meaning: 'Thank you' },
    { native: 'Air', roman: 'air', meaning: 'Water' },
    { native: 'Selamat pagi', roman: 'selamat pagi', meaning: 'Good morning' }
  ], sentence: { native: 'Saya sedang belajar.', roman: 'saya sedang belajar', meaning: 'I am learning' } },
  swahili: { locale: 'sw-KE', phrases: [
    { native: 'Hujambo', roman: 'hujambo', meaning: 'Hello' },
    { native: 'Asante', roman: 'asante', meaning: 'Thank you' },
    { native: 'Maji', roman: 'maji', meaning: 'Water' },
    { native: 'Habari za asubuhi', roman: 'habari za asubuhi', meaning: 'Good morning' }
  ], sentence: { native: 'Ninajifunza.', roman: 'ninajifunza', meaning: 'I am learning' } },
  ukrainian: { locale: 'uk-UA', phrases: [
    { native: 'Привіт', roman: 'pryvit', meaning: 'Hello' },
    { native: 'Дякую', roman: 'dyakuyu', meaning: 'Thank you' },
    { native: 'Вода', roman: 'voda', meaning: 'Water' },
    { native: 'Доброго ранку', roman: 'dobroho ranku', meaning: 'Good morning' }
  ], sentence: { native: 'Я навчаюся.', roman: 'ya navchayusya', meaning: 'I am learning' } },
  polish: { locale: 'pl-PL', phrases: [
    { native: 'Cześć', roman: 'cheshch', meaning: 'Hello' },
    { native: 'Dziękuję', roman: 'jenkoo-yeh', meaning: 'Thank you' },
    { native: 'Woda', roman: 'voda', meaning: 'Water' },
    { native: 'Dzień dobry', roman: 'jen dobry', meaning: 'Good morning' }
  ], sentence: { native: 'Uczę się.', roman: 'oo-cheh shyeh', meaning: 'I am learning' } },
  irish: { locale: 'ga-IE', phrases: [
    { native: 'Dia dhuit', roman: 'dee-a gwit', meaning: 'Hello' },
    { native: 'Go raibh maith agat', roman: 'guh rev mah agat', meaning: 'Thank you' },
    { native: 'Uisce', roman: 'ish-keh', meaning: 'Water' },
    { native: 'Maidin mhaith', roman: 'majin wah', meaning: 'Good morning' }
  ], sentence: { native: 'Tá mé ag foghlaim.', roman: 'taw may egg foh-lim', meaning: 'I am learning' } },
  welsh: { locale: 'cy-GB', phrases: [
    { native: 'Helo', roman: 'helo', meaning: 'Hello' },
    { native: 'Diolch', roman: 'dee-olch', meaning: 'Thank you' },
    { native: 'Dŵr', roman: 'door', meaning: 'Water' },
    { native: 'Bore da', roman: 'bor-eh dah', meaning: 'Good morning' }
  ], sentence: { native: 'Rwy\'n dysgu.', roman: 'roo-in dus-gee', meaning: 'I am learning' } },
  danish: { locale: 'da-DK', phrases: [
    { native: 'Hej', roman: 'hi', meaning: 'Hello' },
    { native: 'Tak', roman: 'tak', meaning: 'Thank you' },
    { native: 'Vand', roman: 'van', meaning: 'Water' },
    { native: 'Godmorgen', roman: 'go-morn', meaning: 'Good morning' }
  ], sentence: { native: 'Jeg lærer.', roman: 'yai lair-er', meaning: 'I am learning' } },
  swedish: { locale: 'sv-SE', phrases: [
    { native: 'Hej', roman: 'hey', meaning: 'Hello' },
    { native: 'Tack', roman: 'tack', meaning: 'Thank you' },
    { native: 'Vatten', roman: 'vatten', meaning: 'Water' },
    { native: 'God morgon', roman: 'goo moron', meaning: 'Good morning' }
  ], sentence: { native: 'Jag lär mig.', roman: 'yah lair may', meaning: 'I am learning' } },
  norwegian: { locale: 'nb-NO', phrases: [
    { native: 'Hei', roman: 'hey', meaning: 'Hello' },
    { native: 'Takk', roman: 'takk', meaning: 'Thank you' },
    { native: 'Vann', roman: 'vann', meaning: 'Water' },
    { native: 'God morgen', roman: 'goo morn', meaning: 'Good morning' }
  ], sentence: { native: 'Jeg lærer.', roman: 'yai lair-er', meaning: 'I am learning' } },
  finnish: { locale: 'fi-FI', phrases: [
    { native: 'Hei', roman: 'hei', meaning: 'Hello' },
    { native: 'Kiitos', roman: 'kiitos', meaning: 'Thank you' },
    { native: 'Vesi', roman: 'vesi', meaning: 'Water' },
    { native: 'Hyvää huomenta', roman: 'hyvaa huomenta', meaning: 'Good morning' }
  ], sentence: { native: 'Minä opiskelen.', roman: 'mina opiskelen', meaning: 'I am learning' } },
  czech: { locale: 'cs-CZ', phrases: [
    { native: 'Ahoj', roman: 'ahoy', meaning: 'Hello' },
    { native: 'Děkuji', roman: 'dyekooyi', meaning: 'Thank you' },
    { native: 'Voda', roman: 'voda', meaning: 'Water' },
    { native: 'Dobré ráno', roman: 'dobre rano', meaning: 'Good morning' }
  ], sentence: { native: 'Učím se.', roman: 'oo-cheem seh', meaning: 'I am learning' } },
  hungarian: { locale: 'hu-HU', phrases: [
    { native: 'Szia', roman: 'see-yah', meaning: 'Hello' },
    { native: 'Köszönöm', roman: 'koesoenoem', meaning: 'Thank you' },
    { native: 'Víz', roman: 'veez', meaning: 'Water' },
    { native: 'Jó reggelt', roman: 'yo reggelt', meaning: 'Good morning' }
  ], sentence: { native: 'Tanulok.', roman: 'tanulok', meaning: 'I am learning' } },
  romanian: { locale: 'ro-RO', phrases: [
    { native: 'Bună', roman: 'buna', meaning: 'Hello' },
    { native: 'Mulțumesc', roman: 'multsumesk', meaning: 'Thank you' },
    { native: 'Apă', roman: 'apa', meaning: 'Water' },
    { native: 'Bună dimineața', roman: 'buna dimineatsa', meaning: 'Good morning' }
  ], sentence: { native: 'Învăț.', roman: 'invat', meaning: 'I am learning' } },
  tamil: { locale: 'ta-IN', phrases: [
    { native: 'வணக்கம்', roman: 'vanakkam', meaning: 'Hello' },
    { native: 'நன்றி', roman: 'nandri', meaning: 'Thank you' },
    { native: 'தண்ணீர்', roman: 'thanneer', meaning: 'Water' },
    { native: 'காலை வணக்கம்', roman: 'kaalai vanakkam', meaning: 'Good morning' }
  ], sentence: { native: 'நான் கற்றுக்கொள்கிறேன்.', roman: 'naan katrukkolgiren', meaning: 'I am learning' } },
  telugu: { locale: 'te-IN', phrases: [
    { native: 'నమస్కారం', roman: 'namaskaram', meaning: 'Hello' },
    { native: 'ధన్యవాదాలు', roman: 'dhanyavadalu', meaning: 'Thank you' },
    { native: 'నీరు', roman: 'neeru', meaning: 'Water' },
    { native: 'శుభోదయం', roman: 'shubhodayam', meaning: 'Good morning' }
  ], sentence: { native: 'నేను నేర్చుకుంటున్నాను.', roman: 'nenu nerchukuntunnanu', meaning: 'I am learning' } },
  gujarati: { locale: 'gu-IN', phrases: [
    { native: 'નમસ્તે', roman: 'namaste', meaning: 'Hello' },
    { native: 'આભાર', roman: 'aabhar', meaning: 'Thank you' },
    { native: 'પાણી', roman: 'paani', meaning: 'Water' },
    { native: 'સુપ્રભાત', roman: 'suprabhat', meaning: 'Good morning' }
  ], sentence: { native: 'હું શીખી રહ્યો છું.', roman: 'hun shikhi rahyo chhun', meaning: 'I am learning' } },
  punjabi: { locale: 'pa-IN', phrases: [
    { native: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', roman: 'sat sri akaal', meaning: 'Hello' },
    { native: 'ਧੰਨਵਾਦ', roman: 'dhanvaad', meaning: 'Thank you' },
    { native: 'ਪਾਣੀ', roman: 'paani', meaning: 'Water' },
    { native: 'ਸ਼ੁਭ ਸਵੇਰ', roman: 'shubh saver', meaning: 'Good morning' }
  ], sentence: { native: 'ਮੈਂ ਸਿੱਖ ਰਿਹਾ ਹਾਂ।', roman: 'main sikh riha haan', meaning: 'I am learning' } }
};
