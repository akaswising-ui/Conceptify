export const languageCourseUnits = [
  {
    id: 'first-steps',
    title: 'First steps',
    subtitle: 'Learn greetings, polite expressions and introductions.',
    sections: [
      {
        id: 'greetings',
        title: 'Greetings and politeness',
        subtitle: 'Say hello, goodbye, please and thank you.',
        chapters: [
          { id: 'hello-goodbye', title: 'Hello, goodbye and polite words', subtitle: 'Recognise greetings and choose a polite response.', focus: 'greetings' }
        ]
      },
      {
        id: 'introductions',
        title: 'Introductions',
        subtitle: 'Share simple details and understand short replies.',
        chapters: [
          { id: 'names', title: 'Names, introductions and replies', subtitle: 'Introduce yourself and practise yes-or-no answers.', focus: 'introductions' }
        ]
      }
    ]
  },
  {
    id: 'daily-life',
    title: 'Daily life',
    subtitle: 'Talk about people, family, food and familiar places.',
    sections: [
      {
        id: 'people',
        title: 'People and family',
        subtitle: 'Describe people and the relationships around you.',
        chapters: [
          { id: 'people', title: 'People, family and friends', subtitle: 'Build vocabulary for people close to you.', focus: 'people' }
        ]
      },
      {
        id: 'food-places',
        title: 'Food and places',
        subtitle: 'Use everyday words for meals, drinks and locations.',
        chapters: [
          { id: 'food-drink', title: 'Food, drink and places', subtitle: 'Recognise useful words for food and nearby places.', focus: 'food' }
        ]
      }
    ]
  },
  {
    id: 'build-sentences',
    title: 'Build sentences',
    subtitle: 'Move from individual words to useful sentence patterns.',
    sections: [
      {
        id: 'sentence-basics',
        title: 'Sentence basics',
        subtitle: 'Use pronouns and common verbs together.',
        chapters: [
          { id: 'pronouns', title: 'Pronouns and everyday actions', subtitle: 'Build short sentences about yourself and other people.', focus: 'pronouns' }
        ]
      },
      {
        id: 'questions',
        title: 'Questions and meaning',
        subtitle: 'Ask simple questions and put words in order.',
        chapters: [
          { id: 'questions', title: 'Questions and word order', subtitle: 'Ask, answer and arrange a clear sentence.', focus: 'questions' }
        ]
      }
    ]
  },
  {
    id: 'use-the-language',
    title: 'Use the language',
    subtitle: 'Combine listening, reading, writing and speaking.',
    sections: [
      {
        id: 'understand',
        title: 'Understand',
        subtitle: 'Read and listen to short everyday messages.',
        chapters: [
          { id: 'listening-review', title: 'Listening and reading review', subtitle: 'Recognise familiar phrases in spoken and written form.', focus: 'listening' }
        ]
      },
      {
        id: 'communicate',
        title: 'Communicate',
        subtitle: 'Write a response and say it aloud.',
        chapters: [
          { id: 'write-a-reply', title: 'Write and speak a reply', subtitle: 'Produce a short response using the target language.', focus: 'writing' }
        ]
      }
    ]
  }
];

export const exerciseSequence = [
  { id: 'recognise', mode: 'choice', label: 'Recognise the meaning' },
  { id: 'build', mode: 'grammar', label: 'Build the phrase' },
  { id: 'listen', mode: 'listening', label: 'Listen and choose' },
  { id: 'read', mode: 'reading', label: 'Read and understand' },
  { id: 'write', mode: 'writing', label: 'Write from memory' },
  { id: 'speak', mode: 'speaking', label: 'Say it aloud' }
];

export const languageLessons = languageCourseUnits.flatMap((unit, unitIndex) =>
  unit.sections.flatMap((section, sectionIndex) =>
    section.chapters.map((chapter) => ({
      ...chapter,
      sectionId: section.id,
      sectionTitle: section.title,
      unitId: unit.id,
      unitTitle: unit.title,
      unit: unitIndex,
      section: sectionIndex,
      mode: exerciseSequence[(unitIndex * 2 + sectionIndex) % exerciseSequence.length].mode
    }))
  )
);
