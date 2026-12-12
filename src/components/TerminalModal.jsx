import { useEffect, useRef, useState } from 'react';
import { PROFILE, PROJECTS } from '../data/portfolio';

export default function TerminalModal({ open, onClose }) {
  const [lines, setLines] = useState([
    { text: 'hitarth.sh v1.0 — type "help" for commands, "exit" or Esc to close.', accent: false }
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef(null);
  const outputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  if (!open) return null;

  function runCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    setHistory((h) => [...h, cmd]);
    setHistIdx(history.length + 1);
    const next = [{ text: `$ ${cmd}`, cmd: true }];
    const lower = cmd.toLowerCase();

    if (lower === 'help') {
      next.push({
        text:
          'available commands:\n' +
          '  help              list commands\n' +
          '  whoami            about Hitarth\n' +
          '  projects          list built projects\n' +
          '  stack             core engineering stack\n' +
          '  contact           email, phone, GitHub, LinkedIn\n' +
          '  sudo hire-hitarth open mail client\n' +
          '  clear             clear output\n' +
          '  exit              close terminal'
      });
    } else if (lower === 'whoami') {
      next.push({
        text:
          `${PROFILE.name} — ${PROFILE.role}\n` +
          `MSc IT @ Dhirubhai Ambani University (DAU), Gandhinagar (2025–present)\n` +
          PROFILE.status
      });
    } else if (lower === 'projects') {
      next.push({
        text: PROJECTS.map((p, i) => `${i + 1}. ${p.title} [${p.categories.join(', ')}]${p.teamTag ? ` (${p.teamTag})` : ''}`).join('\n')
      });
    } else if (lower === 'stack') {
      next.push({
        text:
          'languages   : Python, SQL, JavaScript, TypeScript, C++\n' +
          'data_cloud  : Snowflake, Databricks, PySpark, Airflow, dbt Core, Delta Lake, ADF, Event Hubs, ADLS Gen2, AWS S3\n' +
          'ai_ml       : LLMs, RAG, LangChain, Embeddings, OCR, PyTesseract, pdfplumber, OpenAI API, Llama 3, Gemini, Streamlit, Scikit-learn, PyTorch, Pandas, NumPy\n' +
          'frameworks  : React, Node.js, Express, FastAPI, PyQt6\n' +
          'databases   : PostgreSQL, MySQL, MongoDB, Sequelize\n' +
          'tools       : Selenium, Docker, Docker Compose, Git, REST APIs, CI/CD'
      });
    } else if (lower === 'contact') {
      next.push({
        text:
          `email    -> ${PROFILE.email}\n` +
          `phone    -> ${PROFILE.phone}\n` +
          `linkedin -> ${PROFILE.linkedinDisplay}\n` +
          `github   -> ${PROFILE.githubDisplay}`
      });
    } else if (lower === 'clear') {
      setLines([]);
      return;
    } else if (lower === 'exit') {
      onClose();
      return;
    } else if (lower === 'sudo hire-hitarth') {
      next.push({ text: 'permission granted. opening mail…', accent: true });
      setTimeout(() => {
        window.location.href = `mailto:${PROFILE.email}`;
      }, 260);
    } else {
      next.push({ text: `command not found: ${cmd} (try "help")`, error: true });
    }

    setLines((prev) => [...prev, ...next]);
  }

  return (
    <div
      className="term-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive terminal"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="term-modal">
        <div className="term-titlebar">
          <span>hitarth@portfolio:~ — tty1</span>
          <button type="button" className="term-close" onClick={onClose} aria-label="Close terminal">
            esc / close
          </button>
        </div>

        <div className="term-output" ref={outputRef} role="log" aria-label="Terminal output">
          {lines.map((l, idx) => (
            <div key={idx} className={l.cmd ? 'term-line--cmd' : l.error ? 'term-line--error' : l.accent ? 'term-line--accent' : ''}>
              {l.text}
            </div>
          ))}
        </div>

        <form
          className="term-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
        >
          <label htmlFor="term-input" className="term-prompt">$</label>
          <input
            ref={inputRef}
            id="term-input"
            className="term-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && histIdx > 0) {
                const nextIdx = histIdx - 1;
                setHistIdx(nextIdx);
                setInput(history[nextIdx] || '');
                e.preventDefault();
              } else if (e.key === 'ArrowDown') {
                if (histIdx < history.length - 1) {
                  const nextIdx = histIdx + 1;
                  setHistIdx(nextIdx);
                  setInput(history[nextIdx] || '');
                } else {
                  setHistIdx(history.length);
                  setInput('');
                }
                e.preventDefault();
              }
            }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            placeholder="type 'help'..."
            aria-label="Terminal command input"
          />
        </form>
      </div>
    </div>
  );
}
