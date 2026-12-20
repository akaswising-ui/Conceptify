import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, CheckCircle2, Languages, PencilLine, Search, Upload, Volume2, X } from 'lucide-react';
import { getScriptCurriculum } from '../languages/scriptSchoolData.js';
import './ScriptSchool.css';

function normalize(value, languageId) {
  const locale = languageId === 'turkish' ? 'tr-TR' : undefined;
  return String(value ?? '').normalize('NFC').trim().toLocaleLowerCase(locale);
}

function getGlyph(item) {
  if (typeof item === 'string') return item;
  return item?.glyph || item?.character || String(item ?? '');
}

function displayGlyph(glyph, scriptType, languageId) {
  if (scriptType !== 'Alphabet') return glyph;
  const locale = languageId === 'turkish' ? 'tr-TR' : undefined;
  return glyph + ' ' + glyph.toLocaleLowerCase(locale);
}

export default function ScriptSchool({
  track,
  seed,
  courseState,
  onBack,
  onCompleteCharacter,
  onCompleteWord,
  onImportWords,
  onImportCharacters
}) {
  const curriculum = getScriptCurriculum(track.id);
  const [tab, setTab] = useState('path');
  const [activeGroup, setActiveGroup] = useState(0);
  const [activeChapterGlyphs, setActiveChapterGlyphs] = useState(null);
  const [activeReviewMode, setActiveReviewMode] = useState(false);
  const [activeWordKeys, setActiveWordKeys] = useState(null);
  const [chapterPageBySection, setChapterPageBySection] = useState({});
  const [characterPage, setCharacterPage] = useState(0);
  const [selectedKey, setSelectedKey] = useState('');
  const [characterAnswer, setCharacterAnswer] = useState('');
  const [characterFeedback, setCharacterFeedback] = useState('');
  const [selectedWord, setSelectedWord] = useState(null);
  const [wordAnswer, setWordAnswer] = useState('');
  const [wordFeedback, setWordFeedback] = useState('');
  const [query, setQuery] = useState('');
  const [audioMessage, setAudioMessage] = useState('');
  const [importFeedback, setImportFeedback] = useState('');

  const importedCharacters = Array.isArray(courseState?.importedCharacters) ? courseState.importedCharacters : [];
  const groups = useMemo(() => {
    const base = curriculum.groups || [];
    return importedCharacters.length ? [...base, { title: 'Imported character pack', items: importedCharacters }] : base;
  }, [curriculum, importedCharacters]);
  const allCharacters = useMemo(
    () => groups.flatMap((group) => group.items.map((item) => ({
      glyph: getGlyph(item),
      roman: typeof item === 'string' ? '' : item?.roman || '',
      meaning: typeof item === 'string' ? '' : item?.meaning || '',
      group: group.title,
      key: group.title + ':' + getGlyph(item)
    }))),
    [groups]
  );
  const matchingCharacters = useMemo(() => {
    const group = groups[activeGroup];
    if (!group) return [];
    const term = normalize(query, track.id);
    const sourceItems = activeChapterGlyphs ? group.items.filter((item) => activeChapterGlyphs.includes(getGlyph(item))) : group.items;
    return sourceItems.map((item) => {
      const glyph = getGlyph(item);
      return { glyph, roman: typeof item === 'string' ? '' : item?.roman || '', meaning: typeof item === 'string' ? '' : item?.meaning || '', key: group.title + ':' + glyph, group: group.title };
    }).filter((item) => !term || normalize(item.glyph, track.id).includes(term));
  }, [groups, activeGroup, activeChapterGlyphs, query, track.id]);
  const characterPageSize = 120;
  const characterPageCount = Math.max(1, Math.ceil(matchingCharacters.length / characterPageSize));
  const safeCharacterPage = Math.min(characterPage, characterPageCount - 1);
  const visibleCharacters = matchingCharacters.slice(safeCharacterPage * characterPageSize, (safeCharacterPage + 1) * characterPageSize);
  const firstVisibleCharacter = matchingCharacters.length ? safeCharacterPage * characterPageSize + 1 : 0;
  const lastVisibleCharacter = Math.min((safeCharacterPage + 1) * characterPageSize, matchingCharacters.length);

  const completedCharacters = Array.isArray(courseState?.completedCharacters) ? courseState.completedCharacters : [];
  const completedCharacterReviews = Array.isArray(courseState?.completedCharacterReviews) ? courseState.completedCharacterReviews : [];
  const completedWords = Array.isArray(courseState?.completedWords) ? courseState.completedWords : [];
  const dueCharacterReviews = Object.values(courseState?.characterReviewSchedule || {}).filter((item) => Number(item?.dueAt || 0) <= Date.now()).length;
  const words = useMemo(() => {
    const installedWords = [...(seed?.words || []), ...(Array.isArray(courseState?.importedWords) ? courseState.importedWords : [])];
    const entries = installedWords.map((item, index) => ({
      native: item.native,
      roman: item.roman || '',
      meaning: item.meaning || '',
      key: 'word:' + (item.id || item.native),
      type: item.category || 'Vocabulary pack',
      index
    }));
    (seed?.phrases || []).forEach((item, index) => {
      entries.push({
        native: item.native,
        roman: item.roman,
        meaning: item.meaning,
        key: 'phrase:' + item.native,
        type: 'Word and phrase pack',
        index: entries.length
      });
    });
    if (seed?.sentence?.native) {
      entries.push({
        native: seed.sentence.native,
        roman: seed.sentence.roman,
        meaning: seed.sentence.meaning,
        key: 'sentence:' + seed.sentence.native,
        type: 'Sentence practice',
        index: entries.length
      });
    }
    return entries;
  }, [seed, courseState?.importedWords]);
  const filteredWords = useMemo(() => {
    const term = normalize(query, track.id);
    return words.filter((item) => (!activeWordKeys || activeWordKeys.includes(item.key)) && (!term || [item.native, item.roman, item.meaning].some((value) => normalize(value, track.id).includes(term))));
  }, [words, query, track.id, activeWordKeys]);
  const selectedCharacter = allCharacters.find((item) => item.key === selectedKey) || null;
  const selectedWordEntry = words.find((item) => item.key === selectedWord) || null;
  const totalCharacterCount = allCharacters.length;
  const characterPercent = totalCharacterCount ? Math.min(100, Math.round(completedCharacters.length / totalCharacterCount * 100)) : 0;
  const wordPercent = words.length ? Math.min(100, Math.round(completedWords.length / words.length * 100)) : 0;
  const scriptPathUnits = useMemo(() => {
    const makeCharacterSection = (group, groupIndex, sectionId, titleOverride, review = false) => ({
      id: sectionId,
      title: titleOverride || group.title,
      type: 'characters',
      groupIndex,
      review,
      chapters: Array.from({ length: Math.ceil(group.items.length / 12) }, (_, index) => {
        const start = index * 12;
        const items = group.items.slice(start, start + 12);
        return { id: sectionId + '-chapter-' + (index + 1), title: 'Characters ' + (start + 1) + '–' + (start + items.length), items };
      })
    });
    const core = groups[0] || { title: 'Writing basics', items: [] };
    const variants = groups[1] || core;
    const combinationGroups = [
      makeCharacterSection(core, 0, 'script-core-review', 'Review earlier characters', true),
      ...groups.slice(2).map((group, offset) => makeCharacterSection(group, offset + 2, 'script-combinations-' + (offset + 1)))
    ];
    const vocabularySection = {
      id: 'script-vocabulary',
      title: 'Everyday words and phrases',
      type: 'words',
      chapters: Array.from({ length: Math.ceil(words.length / 6) }, (_, index) => {
        const items = words.slice(index * 6, index * 6 + 6);
        return { id: 'script-vocabulary-chapter-' + (index + 1), title: 'Words ' + (index * 6 + 1) + '–' + (index * 6 + items.length), items };
      })
    };
    return [
      { id: 'script-unit-foundations', title: 'Unit 1 · Foundations', subtitle: 'Learn the core writing symbols.', sections: [makeCharacterSection(core, 0, 'script-core')] },
      { id: 'script-unit-variants', title: 'Unit 2 · Variants and marks', subtitle: 'Learn additional letters, signs and marks.', sections: [makeCharacterSection(variants, groups[1] ? 1 : 0, 'script-variants', groups[1]?.title || 'Review core forms', !groups[1])] },
      { id: 'script-unit-combinations', title: 'Unit 3 · Combinations and reading', subtitle: 'Practise joined forms, syllables and recall.', sections: combinationGroups },
      { id: 'script-unit-words', title: 'Unit 4 · Words and phrases', subtitle: 'Read, write and remember useful vocabulary.', sections: words.length ? [vocabularySection] : [] }
    ].map((unit) => ({ ...unit, sections: unit.sections.filter((section) => section.chapters.length > 0) })).filter((unit) => unit.sections.length > 0);
  }, [groups, words]);

  const scriptPathChapters = useMemo(() => scriptPathUnits.flatMap((unit) =>
    unit.sections.flatMap((section) => section.chapters.map((chapter) => {
      const groupTitle = section.type === 'characters' ? groups[section.groupIndex]?.title || '' : '';
      const complete = section.type === 'characters'
        ? chapter.items.every((item) => (section.review ? completedCharacterReviews : completedCharacters).includes(groupTitle + ':' + getGlyph(item)))
        : chapter.items.every((item) => completedWords.includes(item.key));
      return { ...chapter, unitId: unit.id, unitTitle: unit.title, sectionId: section.id, sectionTitle: section.title, sectionType: section.type, groupIndex: section.groupIndex, complete };
    }))
  ), [scriptPathUnits, groups, completedCharacters, completedCharacterReviews, completedWords]);

  const openScriptChapter = (section, chapter) => {
    setQuery('');
    setImportFeedback('');
    if (section.type === 'characters') {
      setActiveGroup(section.groupIndex);
      setActiveReviewMode(Boolean(section.review));
      setActiveChapterGlyphs(chapter.items.map(getGlyph));
      setActiveWordKeys(null);
      setCharacterPage(0);
      setSelectedKey('');
      setCharacterAnswer('');
      setCharacterFeedback('');
      setTab('characters');
    } else {
      setActiveReviewMode(false);
      setActiveWordKeys(chapter.items.map((item) => item.key));
      setActiveChapterGlyphs(null);
      setSelectedWord(null);
      setWordAnswer('');
      setWordFeedback('');
      setTab('words');
    }
  };

  const scriptChapterIsUnlocked = (chapterId) => {
    const index = scriptPathChapters.findIndex((item) => item.id === chapterId);
    return index <= 0 || scriptPathChapters.slice(0, index).every((item) => item.complete);
  };

  const playAudio = (value) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      setAudioMessage('Text-to-speech is not available on this device or browser.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(value);
      utterance.lang = seed?.locale || 'en-US';
      utterance.rate = 0.78;
      utterance.onerror = () => setAudioMessage('The installed voice cannot read this script on this device.');
      window.speechSynthesis.speak(utterance);
      setAudioMessage('Playing with the device voice. Voice quality depends on installed language voices.');
    } catch {
      setAudioMessage('Audio playback could not be started.');
    }
  };

  const selectCharacter = (key) => {
    setSelectedKey(key);
    setCharacterAnswer('');
    setCharacterFeedback('');
    setAudioMessage('');
  };

  const markCharacter = (character) => {
    if (!character) return;
    const alreadyDone = activeReviewMode
      ? completedCharacterReviews.includes(character.key)
      : completedCharacters.includes(character.key);
    if (alreadyDone) return;
    onCompleteCharacter?.({ ...character, reviewMode: activeReviewMode });
    setCharacterFeedback(activeReviewMode
      ? 'Good recall. This earlier character has been reviewed again.'
      : 'Character added to your learned list. It will return in later review chapters.');
  };

  const checkCharacter = () => {
    if (!selectedCharacter) return;
    if (normalize(characterAnswer, track.id) === normalize(selectedCharacter.glyph, track.id)) {
      markCharacter(selectedCharacter);
      setCharacterFeedback('Correct. You entered the character shown.');
    } else {
      setCharacterFeedback('Not quite. Compare the shape, then try typing it again.');
    }
  };

  const selectWordEntry = (word) => {
    setSelectedWord(word.key);
    setWordAnswer('');
    setWordFeedback('');
    setAudioMessage('');
  };

  const checkWord = () => {
    if (!selectedWordEntry) return;
    if (normalize(wordAnswer, track.id) === normalize(selectedWordEntry.native, track.id)) {
      if (!completedWords.includes(selectedWordEntry.key)) onCompleteWord?.(selectedWordEntry);
      setWordFeedback('Correct. This word or phrase is now in your learned list.');
    } else {
      setWordFeedback('That does not match the target yet. Check the native spelling and try again.');
    }
  };

  const changeTab = (next) => {
    setTab(next);
    setQuery('');
    setCharacterPage(0);
    setImportFeedback('');
    setAudioMessage('');
    if (next === 'characters') { setActiveChapterGlyphs(null); setActiveReviewMode(false); }
    if (next === 'words') setActiveWordKeys(null);
  };

  const importDictionaryPack = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setImportFeedback('');
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Dictionary packs must be 10 MB or smaller.');
      const payload = JSON.parse(await file.text());
      if (payload?.languageId && payload.languageId !== track.id) {
        throw new Error('This pack is for ' + payload.languageId + ', not ' + track.id + '.');
      }
      const wordSource = Array.isArray(payload) ? payload : payload?.words;
      const characterSource = Array.isArray(payload?.characters) ? payload.characters : [];
      if ((!Array.isArray(wordSource) || wordSource.length === 0) && characterSource.length === 0) {
        throw new Error('The JSON file must contain a words array, a characters array, or both.');
      }
      if ((Array.isArray(wordSource) && wordSource.length > 50000) || characterSource.length > 50000) {
        throw new Error('Each words or characters array is limited to 50,000 entries per pack.');
      }
      const validWords = [];
      (Array.isArray(wordSource) ? wordSource : []).forEach((item, index) => {
        if (!item || typeof item.native !== 'string' || !item.native.trim() || typeof item.meaning !== 'string' || !item.meaning.trim()) return;
        validWords.push({
          id: String(item.id || (track.id + '-import-' + index + '-' + item.native.trim())).slice(0, 180),
          native: item.native.trim().slice(0, 180),
          roman: typeof item.roman === 'string' ? item.roman.trim().slice(0, 180) : '',
          meaning: item.meaning.trim().slice(0, 240),
          category: typeof item.category === 'string' ? item.category.trim().slice(0, 80) : 'Imported vocabulary'
        });
      });
      const validCharacters = [];
      characterSource.forEach((item, index) => {
        const glyph = typeof item === 'string' ? item.trim() : typeof item?.glyph === 'string' ? item.glyph.trim() : typeof item?.character === 'string' ? item.character.trim() : '';
        if (!glyph) return;
        validCharacters.push({
          id: String(typeof item === 'string' ? track.id + '-character-' + index : item.id || (track.id + '-character-' + index + '-' + glyph)).slice(0, 180),
          glyph: glyph.slice(0, 32),
          roman: typeof item === 'string' || typeof item?.roman !== 'string' ? '' : item.roman.trim().slice(0, 120),
          meaning: typeof item === 'string' || typeof item?.meaning !== 'string' ? '' : item.meaning.trim().slice(0, 180),
          category: typeof item === 'string' || typeof item?.category !== 'string' ? 'Imported characters' : item.category.trim().slice(0, 80)
        });
      });
      if (!validWords.length && !validCharacters.length) {
        throw new Error('No valid entries were found. Words need native and meaning fields; characters need glyph text.');
      }
      if (validWords.length) onImportWords?.(validWords);
      if (validCharacters.length) onImportCharacters?.(validCharacters);
      const importedParts = [];
      if (validCharacters.length) importedParts.push(validCharacters.length + ' characters');
      if (validWords.length) importedParts.push(validWords.length + ' vocabulary entries');
      setImportFeedback('Imported ' + importedParts.join(' and ') + '. They are now searchable in this course.');
    } catch (error) {
      setImportFeedback(error instanceof Error ? error.message : 'The dictionary pack could not be imported.');
    } finally {
      input.value = '';
    }
  };

  return (
    <div className="script-school page-stack">
      <div className="ls-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> Course path</button>
        <span className="engine-label"><Languages size={13} /> SCRIPT SCHOOL</span>
      </div>

      <section className="ss-hero panel">
        <div className="ss-hero-mark"><span>{track.native}</span></div>
        <span className="eyebrow">{track.name.toUpperCase()} · WRITING SYSTEM</span>
        <h2>Learn how to read and write.</h2>
        <p>{curriculum.scriptName} · {curriculum.scriptType}</p>
        <p className="ss-description">{curriculum.note}</p>
        <p className="ss-description">{dueCharacterReviews} character reviews due · earlier symbols return in the review unit.</p>
        <div className="ss-progress-grid">
          <div><strong>{completedCharacters.length}/{totalCharacterCount}</strong><span>CHARACTERS LEARNED</span><div className="ss-progress-track"><i style={{ width: characterPercent + '%' }} /></div></div>
          <div><strong>{completedWords.length}/{words.length}</strong><span>WORDS PRACTISED</span><div className="ss-progress-track"><i style={{ width: wordPercent + '%' }} /></div></div>
        </div>
      </section>

      <div className="ss-tabs" role="tablist" aria-label="Script learning sections">
        <button type="button" className={tab === 'path' ? 'active' : ''} onClick={() => changeTab('path')}><BookOpen size={15} /> Learning path</button>
        <button type="button" className={tab === 'characters' ? 'active' : ''} onClick={() => changeTab('characters')}><PencilLine size={15} /> Characters</button>
        <button type="button" className={tab === 'words' ? 'active' : ''} onClick={() => changeTab('words')}><Languages size={15} /> Words</button>
      </div>

      {tab === 'path' ? (
        <>
          <section className="ss-section-head">
            <div><span className="eyebrow">SCRIPT COURSE ROADMAP</span><h3>Units, sections and chapters</h3></div>
            <span className="ss-count">{scriptPathChapters.filter((item) => item.complete).length}/{scriptPathChapters.length} chapters</span>
          </section>
          {scriptPathUnits.map((unit, unitIndex) => {
            const unitChapters = scriptPathChapters.filter((item) => item.unitId === unit.id);
            const unitDone = unitChapters.filter((item) => item.complete).length;
            return (
              <section className="ss-path-unit panel" key={unit.id}>
                <div className="ss-path-unit-heading">
                  <span className="ss-path-unit-number">0{unitIndex + 1}</span>
                  <div><strong>{unit.title}</strong><small>{unit.subtitle}</small></div>
                  <span className="ss-count">{unitDone}/{unitChapters.length}</span>
                </div>
                <div className="ss-path-sections">
                  {unit.sections.map((section) => {
                    const sectionChapters = scriptPathChapters.filter((item) => item.sectionId === section.id);
                    const sectionDone = sectionChapters.filter((item) => item.complete).length;
                    const page = Math.min(chapterPageBySection[section.id] || 0, Math.max(0, Math.ceil(section.chapters.length / 12) - 1));
                    const visibleChapters = section.chapters.slice(page * 12, page * 12 + 12);
                    return (
                      <section className="ss-path-section" key={section.id}>
                        <div className="ss-path-section-heading">
                          <div><strong>{section.title}</strong><small>{sectionChapters.length} chapters</small></div>
                          <span>{sectionDone}/{sectionChapters.length}</span>
                        </div>
                        <div className="ss-path-chapter-grid">
                          {visibleChapters.map((chapter) => {
                            const state = scriptPathChapters.find((item) => item.id === chapter.id);
                            const unlocked = scriptChapterIsUnlocked(chapter.id);
                            return (
                              <button type="button" key={chapter.id} className={'ss-path-chapter ' + (state?.complete ? 'complete' : unlocked ? 'available' : 'locked')} disabled={!unlocked} onClick={() => openScriptChapter(section, chapter)}>
                                <span>{state?.complete ? <CheckCircle2 size={14} /> : unlocked ? <PencilLine size={14} /> : <span className="ss-lock-mark">•</span>}</span>
                                <strong>{chapter.title}</strong>
                                <small>{chapter.items.length} {section.type === 'characters' ? 'characters' : 'words'}</small>
                              </button>
                            );
                          })}
                        </div>
                        {section.chapters.length > 12 && (
                          <div className="ss-pagination">
                            <span>{page * 12 + 1}–{Math.min(page * 12 + 12, section.chapters.length)} of {section.chapters.length}</span>
                            <button type="button" disabled={page === 0} onClick={() => setChapterPageBySection((value) => ({ ...value, [section.id]: Math.max(0, page - 1) }))}>Previous</button>
                            <button type="button" disabled={(page + 1) * 12 >= section.chapters.length} onClick={() => setChapterPageBySection((value) => ({ ...value, [section.id]: page + 1 }))}>Next</button>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <p className="ss-boundary-note">Complete each chapter to unlock the next one. Characters and words return in later review activities; mastery is saved separately for every language.</p>
        </>
      ) : tab === 'characters' ? (
        <>
          <section className="ss-section-head">
            <div><span className="eyebrow">CHARACTER INVENTORY</span><h3>Study every item in this starter script set</h3></div>
            <span className="ss-count">{totalCharacterCount} items</span>
          </section>
          <div className="ss-group-tabs" aria-label="Character groups">
            {groups.map((group, index) => (
              <button type="button" key={group.title} className={activeGroup === index ? 'active' : ''} aria-pressed={activeGroup === index} onClick={() => { setActiveGroup(index); setActiveChapterGlyphs(null); setActiveReviewMode(false); setCharacterPage(0); setSelectedKey(''); setCharacterAnswer(''); setCharacterFeedback(''); }}>
                {group.title}
              </button>
            ))}
          </div>
          <label className="ss-search"><Search size={15} /><input value={query} onChange={(event) => { setQuery(event.target.value); setCharacterPage(0); }} placeholder="Find a character…" aria-label="Find a character" /><span>{matchingCharacters.length}</span></label>
          <div className="ss-character-grid" dir={curriculum.direction || 'ltr'}>
            {visibleCharacters.map((item) => {
              const learned = (activeReviewMode ? completedCharacterReviews : completedCharacters).includes(item.key);
              return (
                <button type="button" key={item.key} className={'ss-character-card' + (selectedKey === item.key ? ' selected' : '') + (learned ? ' learned' : '')} aria-pressed={selectedKey === item.key} onClick={() => selectCharacter(item.key)} aria-label={'Study ' + item.glyph}>
                  <strong>{displayGlyph(item.glyph, curriculum.scriptType, track.id)}</strong>
                  <small>{learned ? (activeReviewMode ? 'REVIEWED' : 'LEARNED') : activeReviewMode ? 'RECALL' : 'STUDY'}</small>
                  {learned && <CheckCircle2 size={13} />}
                </button>
              );
            })}
          </div>
          {visibleCharacters.length === 0 && <div className="ss-empty">No matching character in this group.</div>}
          {matchingCharacters.length > characterPageSize && <div className="ss-pagination"><span>{firstVisibleCharacter}–{lastVisibleCharacter} of {matchingCharacters.length}</span><button type="button" disabled={safeCharacterPage === 0} onClick={() => setCharacterPage((page) => Math.max(0, page - 1))}>Previous</button><button type="button" disabled={safeCharacterPage >= characterPageCount - 1} onClick={() => setCharacterPage((page) => Math.min(characterPageCount - 1, page + 1))}>Next</button></div>}

          {selectedCharacter && (
            <section className="ss-practice panel" dir={curriculum.direction || 'ltr'}>
              <div className="ss-practice-top"><div><span className="eyebrow">CHARACTER PRACTICE</span><h3>{selectedCharacter.group}</h3></div><button type="button" className="ss-close" aria-label="Close character practice" onClick={() => setSelectedKey('')}><X size={16} /></button></div>
              <div className="ss-glyph-stage"><strong>{displayGlyph(selectedCharacter.glyph, curriculum.scriptType, track.id)}</strong>{selectedCharacter.roman && <small>{selectedCharacter.roman}</small>}{selectedCharacter.meaning && <small>{selectedCharacter.meaning}</small>}<button type="button" onClick={() => playAudio(selectedCharacter.glyph)}><Volume2 size={15} /> Hear character</button></div>
              <label className="ss-input-label" htmlFor="ss-character-answer">Type the character you see</label>
              <input id="ss-character-answer" className="ss-answer-input" value={characterAnswer} onChange={(event) => setCharacterAnswer(event.target.value)} placeholder="Enter character" autoComplete="off" />
              <div className="ss-practice-actions">
                <button type="button" className="ss-check-button" onClick={checkCharacter} disabled={!characterAnswer.trim()}><Check size={15} /> Check</button>
                <button type="button" className="ss-learn-button" onClick={() => markCharacter(selectedCharacter)} disabled={(activeReviewMode ? completedCharacterReviews : completedCharacters).includes(selectedCharacter.key)}>{(activeReviewMode ? completedCharacterReviews : completedCharacters).includes(selectedCharacter.key) ? (activeReviewMode ? 'Reviewed' : 'Already learned') : activeReviewMode ? 'I remember this' : 'I recognise this'}</button>
              </div>
              {characterFeedback && <p className="ss-feedback">{characterFeedback}</p>}
            </section>
          )}
          <div className="ss-import-row"><label className="ss-import-button"><Upload size={14} /> Import word/character pack<input type="file" accept=".json,application/json" onChange={importDictionaryPack} /></label><span>Up to 50,000 entries per array · 10 MB max</span></div>
          {importFeedback && <p className="ss-import-feedback" role="status">{importFeedback}</p>}
          <p className="ss-import-help">JSON can contain a <code>characters</code> array for extra script entries and/or a <code>words</code> array for vocabulary.</p>
          <a className="ss-template-link" href="/language-dictionary-template.json" download>Download editable JSON template</a>
        </>
      ) : (
        <>
          <section className="ss-section-head">
            <div><span className="eyebrow">VOCABULARY BUILDER</span><h3>Learn words in {track.name}</h3></div>
            <span className="ss-count">{words.length} items</span>
          </section>
          <label className="ss-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search native word or meaning…" aria-label="Search vocabulary" /><span>{filteredWords.length}</span></label>
          <div className="ss-import-row"><label className="ss-import-button"><Upload size={14} /> Import word/character pack<input type="file" accept=".json,application/json" onChange={importDictionaryPack} /></label><span>Up to 50,000 words or characters · 10 MB max</span></div>
          {importFeedback && <p className="ss-import-feedback" role="status">{importFeedback}</p>}
          <p className="ss-import-help">Pack format: <code>{'{"languageId":"' + track.id + '","words":[{"id":"word-1","native":"…","roman":"…","meaning":"…"}],"characters":[{"glyph":"字","roman":"zì","meaning":"character"}]}'}</code></p>
          <a className="ss-template-link" href="/language-dictionary-template.json" download>Download editable JSON template</a>
          <div className="ss-word-list">
            {filteredWords.map((word) => {
              const learned = completedWords.includes(word.key);
              return (
                <button type="button" key={word.key} className={'ss-word-card' + (selectedWord === word.key ? ' selected' : '')} onClick={() => selectWordEntry(word)}>
                  <span className="ss-word-main"><strong dir={curriculum.direction || 'auto'}>{word.native}</strong><small>{word.roman}</small></span>
                  <span className="ss-word-meaning">{word.meaning}</span>
                  <span className="ss-word-status">{learned ? <CheckCircle2 size={15} /> : <ArrowLeft size={15} />}</span>
                </button>
              );
            })}
            {filteredWords.length === 0 && <div className="ss-empty">No matching vocabulary item found.</div>}
          </div>
          {selectedWordEntry && (
            <section className="ss-practice panel">
              <div className="ss-practice-top"><div><span className="eyebrow">WRITE THE WORD</span><h3>{selectedWordEntry.meaning}</h3></div><button type="button" className="ss-close" aria-label="Close word practice" onClick={() => setSelectedWord(null)}><X size={16} /></button></div>
              <div className="ss-glyph-stage"><strong dir={curriculum.direction || 'auto'}>{selectedWordEntry.native}</strong><button type="button" onClick={() => playAudio(selectedWordEntry.native)}><Volume2 size={15} /> Hear word</button></div>
              <p className="ss-word-rom">{selectedWordEntry.roman}</p>
              <label className="ss-input-label" htmlFor="ss-word-answer">Type the native word or phrase</label>
              <input id="ss-word-answer" className="ss-answer-input" dir={curriculum.direction || 'auto'} value={wordAnswer} onChange={(event) => setWordAnswer(event.target.value)} placeholder="Type it here" autoComplete="off" />
              <button type="button" className="ss-check-button full" onClick={checkWord} disabled={!wordAnswer.trim()}><Check size={15} /> Check word</button>
              {wordFeedback && <p className="ss-feedback">{wordFeedback}</p>}
            </section>
          )}
        </>
      )}

      {audioMessage && <p className="ss-audio-message">{audioMessage}</p>}
      <p className="ss-boundary-note">The built-in lists are reviewed starter sets, not complete language dictionaries. Use the JSON pack importer to add more characters and vocabulary to this course. Chinese Hanzi and Japanese Kanji are open-ended character systems; complete coverage requires curated, licensed character and dictionary packs.</p>
    </div>
  );
}
