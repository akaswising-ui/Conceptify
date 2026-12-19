import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Code2, Copy, Play, RotateCcw, Save, Terminal, XCircle } from 'lucide-react';
import { codingTracks, starterCode } from '../data.js';

const JS_RUNNER_DOCUMENT = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; script-src &#39;unsafe-inline&#39; &#39;unsafe-eval&#39;; connect-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"></head><body><script>window.addEventListener("message",function(event){if(!event.data||event.data.type!=="run-code")return;var logs=[];var safeConsole={log:function(){logs.push(Array.prototype.map.call(arguments,String).join(" "));},error:function(){logs.push("ERROR: "+Array.prototype.map.call(arguments,String).join(" "));}};try{var tests=new Function("console",event.data.code+"\\n; return typeof add === \\"function\\" ? [add(3,4),add(-2,2)] : null;")(safeConsole);window.parent.postMessage({type:"conceptify-code-result",ok:Array.isArray(tests)&&tests[0]===7&&tests[1]===0,logs:logs,tests:tests}, "*");}catch(error){window.parent.postMessage({type:"conceptify-code-result",ok:false,logs:logs,error:String(error)}, "*");}});</script></body></html>';

const TRACK_IDS = { Python: 'python', JavaScript: 'javascript', HTML: 'html', CSS: 'css', Java: 'java', Logic: 'logic' };
const HTML_PREVIEW_BASE = '<main class="card"><h1>Conceptify preview</h1><p>Your CSS is rendered inside a restricted preview frame.</p><button>Keep learning</button></main>';

function validateJavaSource(source) {
  const stack = [];
  let quote = null;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];
    if (lineComment) { if (character === '\n') lineComment = false; continue; }
    if (blockComment) { if (character === '*' && next === '/') { blockComment = false; index += 1; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (character === '\\') { escaped = true; continue; }
      if (character === quote) quote = null;
      continue;
    }
    if (character === '/' && next === '/') { lineComment = true; index += 1; continue; }
    if (character === '/' && next === '*') { blockComment = true; index += 1; continue; }
    if (character === '"' || character === "'") { quote = character; continue; }
    if ('({['.includes(character)) stack.push({ character, index });
    if (')}]'.includes(character)) {
      const opening = stack.pop();
      const expected = character === ')' ? '(' : character === '}' ? '{' : '[';
      if (!opening || opening.character !== expected) return { ok: false, message: 'Mismatched closing delimiter at character ' + (index + 1) + '.' };
    }
  }
  if (quote) return { ok: false, message: 'A string is not closed.' };
  if (blockComment) return { ok: false, message: 'A block comment is not closed.' };
  if (stack.length) return { ok: false, message: 'A bracket, brace or parenthesis is not closed.' };
  if (!/\bclass\s+Main\b/.test(source)) return { ok: false, message: 'Declare a class named Main.' };
  if (!/\bpublic\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s+\w+\s*\)/.test(source)) return { ok: false, message: 'Add public static void main(String[] args).' };
  if (!/\bSystem\s*\.\s*out\s*\.\s*println\s*\(/.test(source)) return { ok: false, message: 'Add a System.out.println(...) statement to show the result.' };
  return { ok: true, message: 'Java source structure checks passed. No Java compiler or JVM is connected, so this code was not compiled or executed.' };
}

export default function CodeLab({ savedProjects = {}, codingProgress = {}, onSaveProject = () => {}, onBack, onComplete, onIncorrect = () => {} }) {
  const startedAt = useRef(Date.now());
  const timeoutRef = useRef(null);
  const editorRef = useRef(null);
  const runnerRef = useRef(null);
  const [track, setTrack] = useState('Python');
  const [code, setCode] = useState(starterCode.Python);
  const [result, setResult] = useState(null);
  const [previewDoc, setPreviewDoc] = useState('');
  const [rewarded, setRewarded] = useState(false);
  const [runnerKey, setRunnerKey] = useState(0);
  const [runnerRefReady, setRunnerRefReady] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const trackId = TRACK_IDS[track];

  useEffect(() => {
    const stored = savedProjects[track] || (track === 'HTML' ? savedProjects['HTML / CSS'] : null);
    setCode(stored?.code || starterCode[track]);
    setSaveMessage(stored?.savedAt ? 'Saved on this device' : '');
    setResult(null);
    setPreviewDoc('');
    setRewarded(false);
    startedAt.current = Date.now();
  }, [track, savedProjects]);

  useEffect(() => {
    const receive = (event) => {
      if (event.source !== runnerRef.current?.contentWindow) return;
      if (event.data?.type !== 'conceptify-code-result') return;
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      const tests = event.data.tests;
      const ok = Boolean(event.data.ok);
      setResult({
        ok,
        lines: event.data.error
          ? ['Runtime error: ' + event.data.error]
          : [
              ...(event.data.logs || []),
              'Test 1 · add(3, 4) → ' + (tests ? tests[0] : 'function not found') + ' · expected 7',
              'Test 2 · add(-2, 2) → ' + (tests ? tests[1] : 'function not found') + ' · expected 0',
              ok ? 'JavaScript runtime tests passed.' : 'Check that add(a, b) returns a + b.'
            ]
      });
      if (!ok) onIncorrect();
      if (ok && !rewarded) {
        setRewarded(true);
        onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10, courseId: trackId, title: 'JavaScript · add function challenge' });
      }
    };
    window.addEventListener('message', receive);
    return () => {
      window.removeEventListener('message', receive);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [onComplete, onIncorrect, rewarded, trackId]);

  const changeTrack = (nextTrack) => {
    setTrack(nextTrack);
    setResult(null);
    setPreviewDoc('');
    setRewarded(false);
    setRunnerRefReady(false);
    setRunnerKey((value) => value + 1);
    startedAt.current = Date.now();
  };

  const completeGuidedChallenge = (title) => {
    if (rewarded) return;
    setRewarded(true);
    onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10, courseId: trackId, title });
  };

  const run = () => {
    if (code.length > 20000) {
      setResult({ ok: false, lines: ['Source limit: keep the challenge under 20,000 characters.'] });
      return;
    }
    setResult(null);
    if (track === 'JavaScript') {
      const frame = runnerRef.current;
      if (!frame?.contentWindow || !runnerRefReady) {
        setResult({ ok: false, lines: ['The JavaScript sandbox is still starting. Try Run Code again.'] });
        return;
      }
      setResult({ pending: true, lines: ['Running in an isolated browser frame (5-second limit)…'] });
      frame.contentWindow.postMessage({ type: 'run-code', code }, '*');
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        setResult({ ok: false, lines: ['Execution timed out after 5 seconds. The sandbox was restarted.'] });
        onIncorrect();
        setRunnerRefReady(false);
        setRunnerKey((value) => value + 1);
      }, 5000);
      return;
    }

    if (track === 'Python') {
      const hasFunction = /def\s+add\s*\(\s*a\s*,\s*b\s*\)\s*:/m.test(code);
      const hasReturn = /return\s+a\s*\+\s*b/m.test(code);
      const ok = hasFunction && hasReturn;
      setResult({
        ok,
        lines: [
          'Guided Python source-check challenge: add(a, b)',
          ok ? 'Function declaration and return expression were found.' : 'Expected def add(a, b): followed by an indented return a + b statement.',
          ok ? 'Source checks passed for the documented examples (3 + 4 and -2 + 2).' : 'Edit the function and run the source checks again.',
          'This is a challenge-specific source validator, not a Python interpreter; the program was not executed.'
        ]
      });
      if (!ok) onIncorrect(); else completeGuidedChallenge('Python · add function source challenge');
      return;
    }

    if (track === 'Java') {
      const check = validateJavaSource(code);
      setResult({
        ok: check.ok,
        verified: false,
        lines: ['JAVA SOURCE STRUCTURE CHECK', check.message, 'Runtime status: unavailable. This build does not compile or execute Java source.']
      });
      if (!check.ok) onIncorrect();
      return;
    }

    if (track === 'Logic') {
      const hasInput = /READ\s+a\s*,\s*b/i.test(code);
      const hasCondition = /IF\s+a\s*\+\s*b\s*>\s*5/i.test(code);
      const hasOutput = /PRINT\s+"(?:Large|Small) sum"/i.test(code);
      const ok = hasInput && hasCondition && hasOutput;
      setResult({
        ok,
        lines: [
          ok ? 'Logic challenge source checks passed.' : 'Check the READ, IF and PRINT steps.',
          'The expected solution contains an input pair, a condition and an output for each branch.',
          'This guided validator checks the expected structure; it is not a general-purpose interpreter.'
        ]
      });
      if (!ok) onIncorrect(); else completeGuidedChallenge('Logic · conditional flow challenge');
      return;
    }

    if (track === 'HTML' || track === 'CSS') {
      const isCss = track === 'CSS';
      const doc = isCss
        ? '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src data:"><style>body{font-family:Arial,sans-serif;background:#eef5fb;padding:18px}.card{padding:18px;background:white;color:#182b40;border-radius:12px}button{border:0;border-radius:20px;padding:9px 14px;background:#147da0;color:white}' + code.replace(/<\/style/gi, '<\\/style') + '</style></head><body>' + HTML_PREVIEW_BASE + '</body></html>'
        : '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src data:"><style>body{font-family:Arial,sans-serif;background:#eef5fb;padding:18px}.card{padding:22px;border-radius:16px;background:white;box-shadow:0 8px 28px #14273a20;color:#182b40}button{border:0;border-radius:20px;padding:9px 14px;background:#147da0;color:white}</style></head><body>' + code + '</body></html>';
      setPreviewDoc(doc);
      const ok = isCss
        ? /\.card\s*\{/.test(code) && /border-radius\s*:/.test(code) && /padding\s*:/.test(code)
        : /<h1[\s>]/i.test(code) && /class\s*=\s*["']card["']/i.test(code);
      setResult({
        ok,
        lines: [
          'Isolated preview rendered.',
          ok ? (isCss ? 'The .card rule includes padding and rounded corners.' : 'The document includes a heading and a card element.') : (isCss ? 'Add a .card rule with padding and border-radius.' : 'Include an h1 heading and an element with class="card".'),
          ok ? 'Preview challenge checks passed.' : 'Edit the source and run the checks again.'
        ]
      });
      if (!ok) onIncorrect(); else completeGuidedChallenge(isCss ? 'CSS · learning card style challenge' : 'HTML · learning card markup challenge');
    }
  };

  const resetCode = () => {
    setCode(starterCode[track]);
    setResult(null);
    setPreviewDoc('');
    setSaveMessage('');
    startedAt.current = Date.now();
  };

  const saveCode = () => {
    onSaveProject(track, code);
    setSaveMessage('Saved on this device');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setSaveMessage('Code copied');
    } catch {
      setSaveMessage('Clipboard access is unavailable in this browser');
    }
  };

  const handleEditorKeyDown = (event) => {
    if (event.key !== 'Tab' && event.key !== 'Enter') return;
    event.preventDefault();
    const editor = editorRef.current;
    if (!editor) return;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    if (event.key === 'Tab') {
      const updated = code.slice(0, start) + '  ' + code.slice(end);
      setCode(updated);
      requestAnimationFrame(() => { editor.selectionStart = editor.selectionEnd = start + 2; });
      return;
    }
    const lineStart = code.lastIndexOf('\n', start - 1) + 1;
    const indent = (code.slice(lineStart, start).match(/^\s*/) || [''])[0];
    const insertion = '\n' + indent;
    const updated = code.slice(0, start) + insertion + code.slice(end);
    setCode(updated);
    requestAnimationFrame(() => { editor.selectionStart = editor.selectionEnd = start + insertion.length; });
  };

  const lineCount = code.split('\n').length;
  const progress = codingProgress[trackId] || 0;

  return (
    <div className="learning-activity page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
        <span className="engine-label"><Code2 size={13} /> CODE LAB · {codingTracks.length} TRACKS</span>
      </div>
      <section className="activity-heading">
        <span className="eyebrow">THINK · BUILD · TEST</span>
        <h2>One challenge at a time.</h2>
        <p>Choose a track, edit the starter code, and check what the current runtime can actually verify.</p>
      </section>
      <section className="panel code-panel">
        <div className="track-switcher">
          {codingTracks.map((item) => <button type="button" key={item} className={track === item ? 'selected' : ''} onClick={() => changeTrack(item)}>{item}</button>)}
        </div>
        <div className="challenge-prompt">
          <span className="eyebrow">CHALLENGE 01 · {track.toUpperCase()} · {progress}% TRACK PROGRESS</span>
          <h3>{track === 'HTML' ? 'Create a semantic learning card.' : track === 'CSS' ? 'Style a learning card.' : track === 'Java' ? 'Create a Java Main class.' : track === 'Logic' ? 'Read two values and branch on their sum.' : 'Create an add(a, b) function.'}</h3>
          <p>{track === 'HTML' ? 'Build a card with a heading and a short paragraph. Include class="card" and preview your markup.' : track === 'CSS' ? 'Style the .card selector with padding and rounded corners; inspect the isolated preview.' : track === 'Java' ? 'Write a Main class containing public static void main(String[] args) and a System.out.println call. The current build can check source structure only; it has no JVM.' : track === 'Logic' ? 'Read two numbers, check whether their sum is greater than five, and print the correct message.' : 'Return the sum of two numbers. JavaScript runs in a sandbox; Python uses a guided source validator.'}</p>
        </div>
        <div className="editor-topline"><span><span className="editor-dot" /> editor</span><span>{track.toUpperCase()}</span></div>
        <div className="editor-tools">
          <span>{lineCount} lines</span>
          <div>
            <button type="button" onClick={resetCode}><RotateCcw size={13} /> Reset</button>
            <button type="button" onClick={copyCode}><Copy size={13} /> Copy</button>
            <button type="button" onClick={saveCode}><Save size={13} /> Save</button>
          </div>
        </div>
        <div className="code-editor-layout">
          <pre className="editor-gutter" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')}</pre>
          <textarea ref={editorRef} className="code-editor" spellCheck="false" autoCapitalize="off" autoCorrect="off" value={code}
            onChange={(event) => { setCode(event.target.value); setResult(null); }}
            onKeyDown={handleEditorKeyDown}
            aria-label={track + ' challenge code editor'} />
        </div>
        <div className="editor-save-state" aria-live="polite">{saveMessage}</div>
        <button type="button" className="primary-button full-button run-button" onClick={run} disabled={Boolean(result?.pending)}>
          <Play size={15} fill="currentColor" /> Run Checks <span>{track === 'Java' ? 'NO XP · JVM NOT CONNECTED' : '+35 XP ON PASS'}</span>
        </button>
        {previewDoc && (track === 'HTML' || track === 'CSS') && (
          <div className="preview-wrap">
            <div className="editor-topline"><span>LIVE PREVIEW</span><span>ISOLATED FRAME</span></div>
            <iframe title={track + ' live preview'} sandbox="" srcDoc={previewDoc} />
          </div>
        )}
        {track === 'Java' && <div className="runtime-notice">Java runtime unavailable. Source checks never compile or execute Java; passing this check does not award XP.</div>}
        <div className="console-wrap">
          <div className="console-heading"><span><Terminal size={14} /> OUTPUT CONSOLE</span><span>{result?.pending ? 'RUNNING' : result?.ok && result?.verified !== false ? 'PASSED' : result?.verified === false ? 'SOURCE CHECK' : result ? 'CHECK' : 'READY'}</span></div>
          <div className="console-output">
            {result ? result.lines.map((line, index) => <p key={index} className={result.ok && result.verified !== false ? 'console-success' : ''}>{line}</p>) : <p className="muted">Run the challenge checks to see verified output or an honest runtime status.</p>}
          </div>
          {result && !result.pending && <div className={'console-status ' + (result.ok && result.verified !== false ? 'success' : 'needs-work')}>{result.ok && result.verified !== false ? <CheckCircle2 size={15} /> : <XCircle size={15} />} {result.ok && result.verified !== false ? 'Challenge passed · progress saved' : result.verified === false ? 'Source shape checked only · no execution or XP' : 'Not passed yet · revise and retry'}</div>}
        </div>
      </section>
      <p className="micro-note">JavaScript executes in an isolated browser frame with a 5-second parent timeout. HTML/CSS preview runs in a script-disabled frame. Python and Logic use challenge-specific source validators, not full interpreters. Java performs source-structure checks only and requires a separately configured JVM service for execution.</p>
      <iframe key={runnerKey} ref={runnerRef} title="JavaScript code sandbox" className="hidden-runner" sandbox="allow-scripts" srcDoc={JS_RUNNER_DOCUMENT} onLoad={() => setRunnerRefReady(true)} />
    </div>
  );
}
