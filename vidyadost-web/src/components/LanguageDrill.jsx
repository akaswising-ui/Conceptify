import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Heart, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { languageDrills, languageTracks } from '../data.js';

export default function LanguageDrill({ languageId, hearts, onBack, onComplete, onLoseHeart, onRestoreHearts }) {
  const track = languageTracks.find((item) => item.id === languageId) || languageTracks[0];
  const questions = useMemo(() => languageDrills[track.id] || languageDrills.chinese, [track.id]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [selectedTiles, setSelectedTiles] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [complete, setComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [rewarded, setRewarded] = useState(false);

  const question = questions[questionIndex];

  const check = (answer) => {
    if (feedback?.correct || hearts <= 0) return;
    const correct = answer === question.answer;
    if (correct) {
      setFeedback({ correct: true, text: question.explanation });
      setCorrectCount((value) => value + 1);
      if (!rewarded) {
        onComplete();
        setRewarded(true);
      }
    } else {
      setFeedback({ correct: false, text: 'Not quite. Read the hint and try once more.' });
      onLoseHeart();
    }
  };

  const submitTiles = () => {
    const built = selectedTiles.map((index) => question.tiles[index]).join('');
    check(built);
  };

  const next = () => {
    if (!feedback?.correct) return;
    if (questionIndex + 1 >= questions.length) {
      setComplete(true);
      return;
    }
    setQuestionIndex((value) => value + 1);
    setChoice('');
    setSelectedTiles([]);
    setFeedback(null);
    setRewarded(false);
  };

  const restart = () => {
    setQuestionIndex(0);
    setChoice('');
    setSelectedTiles([]);
    setFeedback(null);
    setComplete(false);
    setCorrectCount(0);
    setRewarded(false);
  };

  return (
    <div className="learning-activity page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
        <div className="hearts-meter" aria-label={hearts + ' hearts remaining'}>
          {Array.from({ length: 5 }).map((_, index) => <Heart key={index} size={15} fill={index < hearts ? 'currentColor' : 'none'} className={index < hearts ? 'heart-full' : 'heart-empty'} />)}
        </div>
      </div>

      {complete ? (
        <section className="activity-result panel">
          <div className="result-emblem"><Sparkles size={30} /></div>
          <span className="eyebrow">LESSON COMPLETE</span>
          <h2>Nice progress.</h2>
          <p>You answered {correctCount} of {questions.length} drills correctly in {track.name}.</p>
          <div className="result-xp">+{correctCount * 15} XP earned across your session</div>
          <button type="button" className="primary-button" onClick={restart}><RotateCcw size={16} /> Practise again</button>
          <button type="button" className="text-button centered" onClick={onBack}>Return to courses</button>
        </section>
      ) : hearts <= 0 ? (
        <section className="activity-result panel">
          <div className="result-emblem warning"><Heart size={28} /></div>
          <span className="eyebrow">TAKE A BREATHER</span>
          <h2>Out of hearts</h2>
          <p>Reset your practice hearts and continue learning. Your saved XP and progress remain unchanged.</p>
          <button type="button" className="primary-button" onClick={onRestoreHearts}>Restore practice hearts</button>
          <button type="button" className="text-button centered" onClick={onBack}>Return to courses</button>
        </section>
      ) : (
        <>
          <section className="activity-heading">
            <span className="eyebrow">{track.native} · {track.level}</span>
            <h2>{track.name} practice</h2>
            <p>Short drills. Useful words. One step at a time.</p>
            <div className="drill-progress"><span style={{ width: ((questionIndex + 1) / questions.length * 100) + '%' }} /></div>
            <small>QUESTION {questionIndex + 1} OF {questions.length}</small>
          </section>

          <section className="panel drill-question">
            <div className="question-label"><span>YOUR CHALLENGE</span><span>+15 XP</span></div>
            <h3>{question.prompt}</h3>
            {question.type === 'tiles' ? (
              <>
                <div className="tile-answer" aria-label="Your answer">
                  {selectedTiles.length ? selectedTiles.map((tileIndex, position) => (
                    <button type="button" key={position} className="answer-tile" onClick={() => setSelectedTiles((items) => items.filter((_, index) => index !== position))}>{question.tiles[tileIndex]}</button>
                  )) : <span className="muted small">Tap the tiles in the correct order</span>}
                </div>
                <div className="word-bank">
                  {question.tiles.map((tile, index) => (
                    <button
                      type="button"
                      key={index}
                      className={'word-tile' + (selectedTiles.includes(index) ? ' used' : '')}
                      disabled={selectedTiles.includes(index) || Boolean(feedback?.correct)}
                      onClick={() => setSelectedTiles((items) => [...items, index])}
                    >{tile}</button>
                  ))}
                </div>
                <button type="button" className="primary-button full-button" disabled={!selectedTiles.length || Boolean(feedback?.correct)} onClick={submitTiles}>Check answer</button>
              </>
            ) : (
              <div className="answer-options">
                {question.options.map((option) => (
                  <button
                    type="button"
                    key={option}
                    className={'answer-option' + (choice === option ? ' chosen' : '') + (feedback?.correct && option === question.answer ? ' correct' : '')}
                    disabled={Boolean(feedback?.correct)}
                    onClick={() => {
                      setChoice(option);
                      check(option);
                    }}
                  ><span>{option}</span><span className="option-indicator">{feedback?.correct && option === question.answer ? <CheckCircle2 size={17} /> : '›'}</span></button>
                ))}
              </div>
            )}
            {feedback && (
              <div className={'feedback-box ' + (feedback.correct ? 'success' : 'error')}>
                {feedback.correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                <div><strong>{feedback.correct ? 'Correct!' : 'Try again'}</strong><p>{feedback.text}</p></div>
              </div>
            )}
            {feedback?.correct && <button type="button" className="primary-button full-button" onClick={next}>{questionIndex + 1 === questions.length ? 'Finish lesson' : 'Continue'} <Sparkles size={15} /></button>}
          </section>
          <p className="micro-note centered">Your XP, hearts and lesson progress are saved in this browser.</p>
        </>
      )}
    </div>
  );
}