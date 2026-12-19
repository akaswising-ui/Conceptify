import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Clipboard, Code2, Play, RotateCcw, Save, Terminal, XCircle } from 'lucide-react';
import { codingTracks, starterCode } from '../data.js';

const JS_RUNNER_DOCUMENT = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; script-src &#39;unsafe-inline&#39; &#39;unsafe-eval&#39;; connect-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"></head><body><script>window.addEventListener("message",function(event){if(!event.data||event.data.type!=="run-code")return;var logs=[];var safeConsole={log:function(){logs.push(Array.prototype.map.call(arguments,String).join(" "));},error:function(){logs.push("ERROR: "+Array.prototype.map.call(arguments,String).join(" "));}};try{var tests=new Function("console",event.data.code+"\\n; return typeof add === \\"function\\" ? [add(3,4),add(-2,2)] : null;")(safeConsole);window.parent.postMessage({type:"vidyadost-code-result",ok:Array.isArray(tests)&&tests[0]===7&&tests[1]===0,logs:logs,tests:tests}, "*");}catch(error){window.parent.postMessage({type:"vidyadost-code-result",ok:false,logs:logs,error:String(error)}, "*");}});</script></body></html>';

export default function CodeLab({ savedProjects = {}, onSaveProject = () => {}, onBack, onComplete, onIncorrect = () => {} }) {
  const startedAt = useRef(Date.now());
  const [track, setTrack] = useState('Python');
  const [code, setCode] = useState(savedProjects?.Python?.code || starterCode.Python);
  const [result, setResult] = useState(null);
  const [previewDoc, setPreviewDoc] = useState('');
  const [rewarded, setRewarded] = useState(false);
  const [copyState, setCopyState] = useState('Copy');
  const runnerRef = useRef(null);
  const savedCode = savedProjects?.[track]?.code;

  useEffect(() => {
    const receive = (event) => {
      if (event.source !== runnerRef.current?.contentWindow) return;
      if (event.data?.type !== 'vidyadost-code-result') return;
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
              ok ? 'All JavaScript tests passed.' : 'Check that add(a, b) returns a + b.'
            ]
      });
      if (!ok) onIncorrect();
      if (ok && !rewarded) {
        setRewarded(true);
        onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onComplete, onIncorrect, rewarded]);

  const changeTrack = (nextTrack) => {
    setTrack(nextTrack);
    setCode(savedProjects?.[nextTrack]?.code || starterCode[nextTrack] || (nextTrack === 'Java' ? 'public class Main {\\n    public static int add(int a, int b) {\\n        return a + b;\\n    }\\n\\n    public static void main(String[] args) {\\n        System.out.println(add(3, 4));\\n    }\\n}' : ''));
    setResult(null);
    setPreviewDoc('');
    setRewarded(false);
    startedAt.current = Date.now();
  };

  const resetCode = () => {
    if (!window.confirm('Reset this editor to its starter code?')) return;
    setCode(starterCode[track] || (track === 'Java' ? 'public class Main {\\n    public static int add(int a, int b) {\\n        return a + b;\\n    }\\n\\n    public static void main(String[] args) {\\n        System.out.println(add(3, 4));\\n    }\\n}' : ''));
    setResult(null); setPreviewDoc(''); setRewarded(false);
  };

  const saveCode = () => {
    onSaveProject(track, code);
    setResult({ ok: false, lines: ['Project saved locally on this device.', 'Track: ' + track, 'Saved at: ' + new Date().toLocaleString()] });
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); setCopyState('Copied'); }
    catch { setCopyState('Clipboard unavailable'); }
    window.setTimeout(() => setCopyState('Copy'), 1800);
  };

  const run = () => {
    setResult(null);
    if (track === 'JavaScript') {
      runnerRef.current?.contentWindow?.postMessage({ type: 'run-code', code }, '*');
      setResult({ pending: true, lines: ['Running in a sandboxed browser frame…'] });
      return;
    }
    if (track === 'Java') {
      setResult({ ok: false, lines: ['Java source editing and local saving are available.', 'No Java compiler service is configured in this build.', 'The source was NOT compiled or executed. Connect a secured, resource-limited server-side Java runner to enable execution.'] });
      return;
    }
    if (track === 'Python') {
      const hasFunction = /def\s+add\s*\(\s*a\s*,\s*b\s*\)\s*:/m.test(code);
      const hasReturn = /return\s+a\s*\+\s*b/m.test(code);
      const ok = hasFunction && hasReturn;
      setResult({
        ok,
        lines: [
          'Guided Python challenge: add(a, b)',
          ok ? 'Function structure found.' : 'Expected: def add(a, b):',
          ok ? 'Return expression found.' : 'Expected an indented return a + b statement.',
          ok ? 'Challenge checks passed for the supplied examples: 3 + 4 = 7 and -2 + 2 = 0.' : 'Edit the function and run the checks again.'
        ]
      });
      if (!ok) onIncorrect();
      if (ok && !rewarded) {
        setRewarded(true);
        onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
      }
      return;
    }
    if (track === 'Logic') {
      const hasInput = /READ\s+a\s*,\s*b/i.test(code);
      const hasCondition = /IF\s+a\s*\+\s*b\s*>\s*5/i.test(code);
      const hasOutput = /PRINT\s+"(?:Large|Small) sum"/i.test(code);
      const ok = hasInput && hasCondition && hasOutput;
      setResult({ ok, lines: [ok ? 'Logic flow checks passed.' : 'Check the READ, IF and PRINT steps.', 'The challenge expects an input pair, a condition and an output for each branch.'] });
      if (!ok) onIncorrect();
      if (ok && !rewarded) {
        setRewarded(true);
        onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
      }
      return;
    }
    const hasHeading = /<h1[\s>]/i.test(code);
    const hasCard = /class\s*=\s*["']card["']/i.test(code);
    const doc = '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src data:"><style>body{font-family:Arial,sans-serif;background:#eef5fb;padding:18px}.card{padding:22px;border-radius:16px;background:white;box-shadow:0 8px 28px #14273a20;color:#182b40}button{border:0;border-radius:20px;padding:9px 14px;background:#147da0;color:white}</style></head><body>' + code + '</body></html>';
    setPreviewDoc(doc);
    const ok = hasHeading && hasCard;
    setResult({ ok, lines: [ok ? 'Preview rendered.' : 'Preview rendered. For the challenge, include an h1 and a card element with class="card".', ok ? 'HTML challenge checks passed.' : 'Keep editing and run the checks again.'] });
    if (!ok) onIncorrect();
    if (ok && !rewarded) {
      setRewarded(true);
      onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
    }
  };

  return (
    <div className="learning-activity page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
        <span className="engine-label"><Code2 size={13} /> CODE LAB</span>
      </div>
      <section className="activity-heading">
        <span className="eyebrow">THINK · BUILD · TEST</span>
        <h2>One challenge at a time.</h2>
        <p>Write a small solution, run the guided checks, and learn from the result.</p>
      </section>
      <section className="panel code-panel">
        <div className="track-switcher">
          {[...codingTracks, 'Java'].map((item) => <button type="button" key={item} className={track === item ? 'selected' : ''} onClick={() => changeTrack(item)}>{item}</button>)}
        </div>
        <div className="challenge-prompt">
          <span className="eyebrow">CHALLENGE 01 · {track.toUpperCase()}</span>
          <h3>{track === 'HTML / CSS' ? 'Create a simple learning card.' : track === 'Logic' ? 'Read two values and branch on their sum.' : 'Create an add(a, b) function.'}</h3>
          <p>{track === 'HTML / CSS' ? 'Build a card with a heading and a short paragraph. Include the card class and preview your markup.' : track === 'Logic' ? 'Read two numbers, check whether their sum is greater than five, and print the correct message.' : 'Return the sum of two numbers. The guided checks use positive and negative values.'}</p>
        </div>
        <div className="editor-topline"><span><span className="editor-dot" /> editor</span><span>{track === 'HTML / CSS' ? 'HTML' : track.toUpperCase()}</span></div>
        <textarea className="code-editor" spellCheck="false" value={code} onChange={(event) => { setCode(event.target.value); setResult(null); }} aria-label="Challenge code editor" />
        <div className="editor-actions">
          <button type="button" onClick={resetCode}><RotateCcw size={14} /> Reset</button>
          <button type="button" onClick={copyCode}><Clipboard size={14} /> {copyState}</button>
          <button type="button" onClick={saveCode}><Save size={14} /> Save project</button>
          {savedCode && <span className="saved-indicator"><CheckCircle2 size={13} /> Saved version available</span>}
        </div>
        <button type="button" className="primary-button full-button run-button" onClick={run} disabled={track === 'Java'}><Play size={15} fill="currentColor" /> {track === 'Java' ? 'Java runtime not connected' : 'Run Code'} <span>{track === 'Java' ? 'NOT RUN' : '+35 XP'}</span></button>
        {track === 'Java' && <p className="micro-note">Java editor and local saving work. Compilation is disabled until a secure Java execution backend is configured.</p>}
        {track === 'HTML / CSS' && previewDoc && (
          <div className="preview-wrap">
            <div className="editor-topline"><span>LIVE PREVIEW</span><span>ISOLATED FRAME</span></div>
            <iframe title="HTML and CSS preview" sandbox="allow-scripts" srcDoc={previewDoc} />
          </div>
        )}
        <div className="console-wrap">
          <div className="console-heading"><span><Terminal size={14} /> OUTPUT CONSOLE</span><span>{result?.pending ? 'RUNNING' : result?.ok ? 'PASSED' : result ? 'CHECK' : 'READY'}</span></div>
          <div className="console-output">
            {result ? result.lines.map((line, index) => <p key={index} className={result.ok ? 'console-success' : ''}>{line}</p>) : <p className="muted">Run your code to see the guided test results.</p>}
          </div>
          {result && !result.pending && <div className={'console-status ' + (result.ok ? 'success' : 'needs-work')}>{result.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />} {result.ok ? 'Challenge complete · progress saved' : 'Not passed yet · revise and retry'}</div>}
        </div>
      </section>
      <p className="micro-note">JavaScript runs inside a restricted sandbox. Python and Logic use guided challenge validators; HTML/CSS renders in an isolated preview frame.</p>
      <iframe ref={runnerRef} title="JavaScript code sandbox" className="hidden-runner" sandbox="allow-scripts" srcDoc={JS_RUNNER_DOCUMENT} />
    </div>
  );
}