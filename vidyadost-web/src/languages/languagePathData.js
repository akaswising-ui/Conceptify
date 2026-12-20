export const languageCourseUnits = [
  {
    id: 'first-steps',
    title: 'First steps',
    subtitle: 'Get comfortable with greetings, names and everyday basics.',
    sections: [
      {
        id: 'greetings',
        title: 'Greetings',
        subtitle: 'Meet, greet and say goodbye.',
        chapters: [
          { id: 'hello-goodbye', title: 'Hello and goodbye', subtitle: 'Recognise and say a first greeting.', focus: 'greetings' },
          { id: 'polite-words', title: 'Please and thank you', subtitle: 'Use polite everyday expressions.', focus: 'politeness' }
        ]
      },
      {
        id: 'introductions',
        title: 'Introductions',
        subtitle: 'Share simple information.',
        chapters: [
          { id: 'names', title: 'Names and introductions', subtitle: 'Say your name and meet someone.', focus: 'introductions' },
          { id: 'yes-no', title: 'Yes, no and simple answers', subtitle: 'Understand short replies.', focus: 'answers' }
        ]
      }
    ]
  },
  {
    id: 'daily-life',
    title: 'Daily life',
    subtitle: 'Practise useful language for people, food and places.',
    sections: [
      {
        id: 'people',
        title: 'People and family',
        subtitle: 'Talk about people around you.',
        chapters: [
          { id: 'people', title: 'People', subtitle: 'Learn words for people.', focus: 'people' },
          { id: 'family', title: 'Family and friends', subtitle: 'Talk about family and friends.', focus: 'family' }
        ]
      },
      {
        id: 'food-places',
        title: 'Food and places',
        subtitle: 'Build a useful everyday vocabulary.',
        chapters: [
          { id: 'food-drink', title: 'Food and drink', subtitle: 'Recognise common food and drink words.', focus: 'food' },
          { id: 'places', title: 'Places around you', subtitle: 'Name familiar places.', focus: 'places' }
        ]
      }
    ]
  },
  {
    id: 'build-sentences',
    title: 'Build sentences',
    subtitle: 'Move from individual words to clear sentences.',
    sections: [
      {
        id: 'sentence-basics',
        title: 'Sentence basics',
        subtitle: 'Understand how simple sentences work.',
        chapters: [
          { id: 'pronouns', title: 'Pronouns', subtitle: 'I, you, we and they.', focus: 'pronouns' },
          { id: 'everyday-verbs', title: 'Everyday verbs', subtitle: 'Use common actions in context.', focus: 'verbs' }
        ]
      },
      {
        id: 'questions',
        title: 'Questions and meaning',
        subtitle: 'Ask, answer and correct a sentence.',
        chapters: [
          { id: 'questions', title: 'Ask a question', subtitle: 'Understand simple question patterns.', focus: 'questions' },
          { id: 'sentence-order', title: 'Put a sentence together', subtitle: 'Build a correct short sentence.', focus: 'word-order' }
        ]
      }
    ]
  },
  {
    id: 'use-the-language',
    title: 'Use the language',
    subtitle: 'Bring reading, listening, writing and speaking together.',
    sections: [
      {
        id: 'understand',
        title: 'Understand',
        subtitle: 'Read and listen to short messages.',
        chapters: [
          { id: 'listening-review', title: 'Listen and remember', subtitle: 'Review familiar words by listening.', focus: 'listening' },
          { id: 'reading-review', title: 'Read a short message', subtitle: 'Recognise familiar words in context.', focus: 'reading' }
        ]
      },
      {
        id: 'communicate',
        title: 'Communicate',
        subtitle: 'Write and say a useful response.',
        chapters: [
          { id: 'write-a-reply', title: 'Write a reply', subtitle: 'Type a short native-language answer.', focus: 'writing' },
          { id: 'speak-review', title: 'Speak and review', subtitle: 'Say a phrase and revisit earlier words.', focus: 'speaking' }
        ]
      }
    ]
  }
];

export const languageLessons = languageCourseUnits.flatMap((unit, unitIndex) =>
  unit.sections.flatMap((section, sectionIndex) =>
    section.chapters.map((chapter, chapterIndex) => ({
      ...chapter,
      sectionId: section.id,
      sectionTitle: section.title,
      unitId: unit.id,
      unitTitle: unit.title,
      unit: unitIndex,
      section: sectionIndex,
      chapter: chapterIndex,
      mode: ['choice', 'grammar', 'listening', 'reading', 'writing', 'speaking'][chapterIndex % 6]
    }))
  )
);

export const exerciseSequence = [
  { id: 'recognise', mode: 'choice', label: 'Recognise the meaning' },
  { id: 'build', mode: 'grammar', label: 'Build the phrase' },
  { id: 'listen', mode: 'listening', label: 'Listen and choose' },
  { id: 'read', mode: 'reading', label: 'Read and understand' },
  { id: 'write', mode: 'writing', label: 'Write from memory' },
  { id: 'speak', mode: 'speaking', label: 'Say it aloud' }
];
