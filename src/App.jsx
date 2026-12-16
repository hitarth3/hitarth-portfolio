import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import ScrollExperience3D from './components/ScrollExperience3D';
import ProjectCard from './components/ProjectCard';
import TerminalModal from './components/TerminalModal';
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  GithubIcon,
  LinkedinIcon,
  MailIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  TerminalIcon
} from './components/Icons';
import {
  EXPERIENCE,
  HERO_STAGES,
  PROFILE,
  PROJECT_FILTERS,
  PROJECTS,
  RECEIPTS,
  STACK_COMMENTS,
  STACK_JSON
} from './data/portfolio';

const NAV_ITEMS = [
  { id: 'journey', label: 'Architecture' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' }
];

export default function App() {
  const [themePreference, setThemePreference] = useState(() => {
    try {
      const saved = localStorage.getItem('hs_theme');
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  });
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const theme = themePreference ?? (systemDark ? 'dark' : 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('top');
  const [scrollPct, setScrollPct] = useState(0);
  const [chapterProgress, setChapterProgress] = useState(0);
  const [webglReady, setWebglReady] = useState(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [manualStageLock, setManualStageLock] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [projectSearch, setProjectSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState({});
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [copyFeedback, setCopyFeedback] = useState(null);

  const journeyRef = useRef(null);
  const projectSearchRef = useRef(null);
  const beatRefs = useRef([]);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const copyTimer = useRef(null);
  const copyRequest = useRef(0);

  useEffect(() => {
    console.log(
      '%c[hitarth.sys]%c Welcome to the source.\n' +
        'Built with React, Three.js, and precision CSS.\n' +
        'Tip: press ` (backtick) for the interactive CLI.',
      'background:#FF5A1F;color:#15171A;font-weight:bold;padding:2px 6px;border-radius:4px;',
      'color:inherit;'
    );
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemDark(event.matches);
    setSystemDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
  }, [theme]);

  useEffect(() => () => {
    clearTimeout(copyTimer.current);
    copyRequest.current += 1;
  }, []);

  useEffect(() => {
    const ids = ['top', 'journey', 'about', 'work', 'projects', 'stack', 'receipts', 'contact'];

    function onScroll() {
      const doc = document.documentElement;
      const top = window.scrollY || doc.scrollTop || 0;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(1, Math.max(0, top / max)));

      const triggerY = window.innerHeight * 0.36;
      let cur = 'top';
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= triggerY) cur = id;
      });
      setActiveNav(cur);

      const jEl = journeyRef.current;
      if (jEl) {
        const rect = jEl.getBoundingClientRect();
        const span = Math.max(1, rect.height - window.innerHeight * 0.45);
        const raw = (-rect.top + window.innerHeight * 0.25) / span;
        const clamped = Math.min(1, Math.max(0, raw));
        setChapterProgress(clamped);

        // On desktop side-by-side scrollytelling, sync active 3D stage to the visible narrative card
        if (!manualStageLock && window.innerWidth >= 900) {
          let closestIdx = 0;
          let closestDist = Infinity;
          const midY = window.innerHeight * 0.44;
          beatRefs.current.forEach((cardEl, idx) => {
            if (!cardEl) return;
            const cr = cardEl.getBoundingClientRect();
            const cardMid = cr.top + cr.height / 2;
            const d = Math.abs(cardMid - midY);
            if (d < closestDist) {
              closestDist = d;
              closestIdx = idx;
            }
          });
          setActiveStageIndex(closestIdx);
        }
      }
    }

    const resizeObserver = new ResizeObserver(onScroll);
    resizeObserver.observe(document.body);
    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, [manualStageLock]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (termOpen) setTermOpen(false);
        else if (menuOpen) setMenuOpen(false);
        return;
      }
      if (e.key === '`' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName || '';
        const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;
        if (!typing) {
          e.preventDefault();
          setTermOpen((v) => !v);
        }
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [termOpen, menuOpen]);

  const filteredProjects = useMemo(() => {
    const terms = projectSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PROJECTS.filter((project) => {
      if (activeFilter !== 'All' && !project.categories.includes(activeFilter)) return false;
      const searchable = [project.title, project.summary, ...project.categories, ...project.stack].join(' ').toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
  }, [activeFilter, projectSearch]);

  const activeStage = HERO_STAGES[activeStageIndex] || HERO_STAGES[0];
  const stackEntries = Object.entries(STACK_JSON);

  function toggleTheme(event) {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const applyTheme = () => {
      setThemePreference(nextTheme);
      try {
        localStorage.setItem('hs_theme', nextTheme);
      } catch {
        /* The toggle still works for the current page. */
      }
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme();
      return;
    }

    const root = document.documentElement;
    if (root.classList.contains('theme-reveal')) return;

    const button = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? event.clientX : button.left + button.width / 2;
    const y = event.detail ? event.clientY : button.top + button.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.classList.add('theme-reveal');

    const transition = document.startViewTransition(() => flushSync(applyTheme));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 500, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => transition.skipTransition());

    const clearReveal = () => root.classList.remove('theme-reveal');
    transition.finished.then(clearReveal, clearReveal);
  }

  function toggleExpand(id) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSelectStage(idx) {
    setActiveStageIndex(idx);
    setManualStageLock(true);
    setTimeout(() => setManualStageLock(false), 1800);
  }

  function handleJumpToFilter(filter) {
    setProjectSearch('');
    setActiveFilter(filter);
    const el = document.getElementById('projects');
    el?.scrollIntoView();
  }

  async function copyWithFeedback(key, text) {
    const request = ++copyRequest.current;
    clearTimeout(copyTimer.current);
    setCopyFeedback(null);

    let copied;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = fallbackCopy(text);
    }

    if (request !== copyRequest.current) return;
    setCopyFeedback({ key, copied, request });
    copyTimer.current = setTimeout(() => setCopyFeedback(null), 2000);
  }

  function fallbackCopy(text) {
    const field = document.createElement('textarea');
    const previousFocus = document.activeElement;
    field.value = text;
    field.readOnly = true;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    try {
      document.body.appendChild(field);
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      previousFocus?.focus?.({ preventScroll: true });
    }
  }

  function renderCopyButton(key, value, label) {
    const feedback = copyFeedback?.key === key ? copyFeedback : null;
    return (
      <button
        type="button"
        className={`copy-btn${feedback?.copied ? ' is-copied' : ''}`}
        onClick={() => copyWithFeedback(key, value)}
      >
        {feedback?.copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
        <span>{feedback ? (feedback.copied ? 'Copied' : 'Try again') : label}</span>
        {feedback?.copied && <span key={feedback.request} className="copy-particles" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <div className="container">
          <div className="nav-bar">
            <a href="#top" className="monogram" aria-label="Hitarth Shah — home">
              HS
            </a>

            <nav aria-label="Primary navigation">
              <ul className="nav-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={activeNav === item.id ? 'is-current' : ''}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="nav-actions">
              <button
                type="button"
                className="icon-pill-btn"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
                <span className="theme-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>

              <button
                type="button"
                className="menu-toggle"
                aria-expanded={menuOpen}
                aria-controls="mobile-drawer"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div id="mobile-drawer" className="mobile-drawer">
              <nav aria-label="Mobile navigation">
                <ul>
                  {NAV_ITEMS.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={activeNav === item.id ? 'is-current' : ''}
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setTermOpen(true);
                      }}
                    >
                      <TerminalIcon size={15} />
                      <span>Interactive CLI</span>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>

        <div className="scroll-ruler" role="progressbar" aria-label="Page scroll progress" aria-valuenow={Math.round(scrollPct * 100)}>
          <div className="scroll-ruler-fill" style={{ transform: `scaleX(${scrollPct.toFixed(4)})` }} />
        </div>
      </header>

      <main id="main-content">
        {/* HERO — Clean Name-First Identity Above the Fold */}
        <section id="top" className="hero">
          <div className="container">
            <div className="hero-inner">
              <h1 className="hero-name">{PROFILE.name}</h1>
              <p className="hero-role">{PROFILE.role}</p>
              <p className="hero-intro">{PROFILE.heroIntro}</p>

              <div className="hero-ctas">
                <a className="btn btn--primary" href={`mailto:${PROFILE.email}`}>
                  <MailIcon size={16} />
                  <span>Email me</span>
                </a>
                <a
                  className="btn btn--secondary"
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GithubIcon size={16} />
                  <span>GitHub</span>
                  <ArrowUpRightIcon size={14} />
                </a>
                <a
                  className="btn btn--secondary"
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkedinIcon size={16} />
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              </div>

              <a href="#journey" className="hero-scroll-link">
                <span>Explore my architecture</span>
                <ArrowDownIcon size={15} />
              </a>
            </div>
            <button type="button" className="nexus-link" onClick={() => handleJumpToFilter('All')}>
              <svg viewBox="0 0 360 208" fill="none" aria-hidden="true">
                {[36, 104, 172].map((y, index) => (
                  <g key={y}>
                    <path id={`route-${index}`} d={`M28 104 H190 C250 104 233 ${y} 292 ${y} H332`} stroke="var(--rule)" strokeWidth="2" />
                    <use href={`#route-${index}`} className="signal" stroke="var(--orange)" strokeWidth="4" strokeLinecap="round" style={{ animationDelay: `${index * 0.55}s` }} />
                    <rect x="310" y={y - 14} width="36" height="28" rx="5" fill="var(--surface)" stroke="currentColor" />
                    <path d={`M319 ${y} h18`} stroke="currentColor" strokeDasharray="3 4" />
                  </g>
                ))}
                <circle cx="28" cy="104" r="14" fill="var(--ink)" />
                {[0, 1, 2].map(i => (
                  <path key={i} transform={`translate(0 ${i * -16})`} d="M104 120 l52 -28 52 28 -52 28Z" fill={i === 2 ? 'var(--orange)' : 'var(--surface)'} stroke="currentColor" strokeWidth="2" />
                ))}
              </svg>
              <span>Featured work · MCP Nexus <ArrowDownIcon size={15} /></span>
            </button>
          </div>
        </section>

        {/* INTERACTIVE 3D ARCHITECTURE JOURNEY (Dedicated Apple-style Scrollytelling Chapter) */}
        <section id="journey" ref={journeyRef} className="section journey-section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">01 · Architecture</span>
              <h2 className="section-title">How systems connect end to end</h2>
              <p className="section-sub">
                From responsive UI down through APIs, LLM pipelines, and cloud lakehouses.
              </p>
            </div>

            <div className="journey-layout">
              {/* Mobile & Desktop Sticky / Contained Interactive 3D Viewport */}
              <div className="journey-visual-col">
                <div
                  className="journey-stage-card"
                  onPointerDown={(e) => {
                    dragRef.current = {
                      active: true,
                      startX: e.clientX,
                      startY: e.clientY,
                      baseX: dragOffset.x,
                      baseY: dragOffset.y
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!dragRef.current.active) return;
                    const dx = (e.clientX - dragRef.current.startX) / 220;
                    const dy = (e.clientY - dragRef.current.startY) / 220;
                    setDragOffset({
                      x: Math.max(-0.8, Math.min(0.8, dragRef.current.baseX + dx)),
                      y: Math.max(-0.45, Math.min(0.45, dragRef.current.baseY + dy))
                    });
                  }}
                  onPointerUp={() => { dragRef.current.active = false; }}
                  onPointerCancel={() => { dragRef.current.active = false; }}
                >
                  <div className="journey-stage-hud">
                    <span className="stage-hud-badge">
                      <span className="stage-hud-step">{activeStage.step}</span>
                      <span>{activeStage.id}</span>
                    </span>
                    <span className="stage-hud-hint">{webglReady === false ? 'Select a layer below' : 'Tap node · Drag 3D'}</span>
                  </div>

                  {webglReady !== false ? (
                    <ScrollExperience3D
                      theme={theme}
                      stages={HERO_STAGES}
                      activeStageIndex={activeStageIndex}
                      chapterProgress={chapterProgress}
                      dragOffset={dragOffset}
                      onSelectStage={handleSelectStage}
                      onReady={setWebglReady}
                      ready={webglReady === true}
                    />
                  ) : (
                    <div className="journey-canvas-wrap journey-fallback" role="img" aria-label="Architecture diagram unavailable. Use the layer buttons below.">
                      <svg viewBox="0 0 260 160" width="240" height="150" aria-hidden="true">
                        <circle cx="130" cy="80" r="56" fill="none" stroke="var(--rule)" strokeWidth="1.5" strokeDasharray="4 4" />
                        <circle cx="130" cy="80" r="24" fill="var(--orange)" opacity="0.9" />
                      </svg>
                    </div>
                  )}

                  <div className="stage-flow-bar" aria-live="polite">
                    <span className="stage-flow-dot" aria-hidden="true" />
                    <span className="stage-flow-text">{activeStage.flowSummary}</span>
                  </div>

                  {/* Mobile layer switcher pills directly integrated cleanly beneath 3D stage */}
                  <div className="journey-pills" role="tablist" aria-label="Select architecture layer">
                    {HERO_STAGES.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        role="tab"
                        aria-selected={activeStageIndex === idx}
                        className={`journey-pill${activeStageIndex === idx ? ' is-active' : ''}`}
                        onClick={() => handleSelectStage(idx)}
                      >
                        <span className="pill-step">{st.step}</span>
                        <span>{st.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile active chapter detail panel (clean single-card readout, zero cramping) */}
                <div className="journey-mobile-detail">
                  <div className="beat-top">
                    <span className="beat-step">{activeStage.step} · {activeStage.id}</span>
                    <button
                      type="button"
                      className="beat-jump-btn"
                      onClick={() => handleJumpToFilter(activeStage.filter)}
                    >
                      <span>View {activeStage.filter}</span>
                      <ArrowUpRightIcon size={14} />
                    </button>
                  </div>
                  <h3 className="beat-title">{activeStage.title}</h3>
                  <p className="beat-desc">{activeStage.description}</p>
                  <p className="beat-tools">{activeStage.tools}</p>
                </div>
              </div>

              {/* Desktop narrative beat list (synced smoothly to scroll + clickable) */}
              <div className="journey-beats-col" aria-label="Engineering architecture pillars">
                {HERO_STAGES.map((st, idx) => {
                  const active = activeStageIndex === idx;
                  return (
                    <article
                      key={st.id}
                      ref={(el) => { beatRefs.current[idx] = el; }}
                      className={`journey-beat-card${active ? ' is-active' : ''}`}
                      onClick={() => handleSelectStage(idx)}
                    >
                      <div className="beat-top">
                        <span className="beat-step">{st.step} · {st.id}</span>
                        <button
                          type="button"
                          className="beat-jump-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleJumpToFilter(st.filter);
                          }}
                        >
                          <span>View {st.filter}</span>
                          <ArrowUpRightIcon size={14} />
                        </button>
                      </div>
                      <h3 className="beat-title">{st.title}</h3>
                      <p className="beat-flow mono">{st.flowSummary}</p>
                      <p className="beat-desc">{st.description}</p>
                      <p className="beat-tools">{st.tools}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">02 · About</span>
              <h2 className="section-title">How I work &amp; where I study</h2>
            </div>

            <div className="about-grid">
              <div className="card-surface bio-card">
                <div className="card-meta-row">
                  <span className="mono">README.md</span>
                  <span className="mono muted">Ahmedabad / Gandhinagar</span>
                </div>
                <p className="bio-text">{PROFILE.about}</p>
              </div>

              <div className="edu-stack" aria-label="Education timeline">
                {PROFILE.education.map((edu) => (
                  <article key={edu.degree} className="card-surface edu-card">
                    <span className="edu-year">{edu.years}</span>
                    <h3 className="edu-degree">{edu.degree}</h3>
                    <p className="edu-school">{edu.school}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="work" className="section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">03 · Experience</span>
              <h2 className="section-title">Production engineering</h2>
            </div>

            <div className="card-surface exp-card">
              <div className="exp-header">
                <h3 className="exp-role">{EXPERIENCE.role}</h3>
                <span className="exp-period">{EXPERIENCE.period}</span>
              </div>
              <ul className="exp-list">
                {EXPERIENCE.commits.map((c) => (
                  <li key={c.hash} className="exp-item">
                    <div className="exp-meta">
                      <span className="exp-hash">{c.hash}</span>
                      <span className="exp-branch">{c.branch}</span>
                    </div>
                    <p className="exp-msg">{c.message}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">04 · Projects</span>
              <h2 className="section-title">Selected projects</h2>
            </div>

            <label className="project-search">
              <span>Search projects</span>
              <input
                ref={projectSearchRef}
                type="search"
                value={projectSearch}
                placeholder="Project name or technology"
                onChange={(event) => setProjectSearch(event.target.value)}
              />
            </label>

            <div className="filter-bar" role="group" aria-label="Filter projects by category">
              {PROJECT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className="filter-btn"
                  aria-pressed={activeFilter === f}
                  onClick={() => setActiveFilter(f)}
                >
                  {f}
                </button>
              ))}
              <span className="filter-status" aria-live="polite">
                {activeFilter === 'All'
                  ? `Showing ${filteredProjects.length} of ${PROJECTS.length}`
                  : `${activeFilter} · ${filteredProjects.length} project${filteredProjects.length === 1 ? '' : 's'}`}
              </span>
            </div>

            {filteredProjects.length > 0 ? (
              <div className="projects-grid">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    expanded={!!expandedIds[project.id]}
                    onToggleExpand={toggleExpand}
                  />
                ))}
              </div>
            ) : (
              <div className="project-empty card-surface">
                <h3>No matching projects</h3>
                <p>Try another search or reset the filters.</p>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    setProjectSearch('');
                    setActiveFilter('All');
                    projectSearchRef.current?.focus();
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* STACK */}
        <section id="stack" className="section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">05 · Stack</span>
              <h2 className="section-title">Tools &amp; technologies</h2>
            </div>

            <div className="card-surface code-card" role="region" aria-label="stack.jsonc file">
              <div className="code-header">
                <div className="code-title-wrap">
                  <span className="window-dots" aria-hidden="true">
                    <span className="window-dot window-dot--accent" />
                    <span className="window-dot" />
                    <span className="window-dot" />
                  </span>
                  <span className="mono">stack.jsonc</span>
                </div>
                {renderCopyButton('stack', JSON.stringify(STACK_JSON, null, 2), 'Copy JSON')}
              </div>

              <div className="code-body">
                {STACK_COMMENTS.map((c, idx) => (
                  <div key={idx} className="code-line">
                    <span className="ln">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="code-text tok-comment">{c}</span>
                  </div>
                ))}
                <div className="code-line">
                  <span className="ln">05</span>
                  <span className="code-text tok-punct">{'{'}</span>
                </div>
                {stackEntries.map(([key, arr], idx) => (
                  <div key={key} className="code-line">
                    <span className="ln">{String(idx + 6).padStart(2, '0')}</span>
                    <span className="code-text">
                      {'  '}
                      <span className="tok-key">"{key}"</span>
                      <span className="tok-punct">: [</span>
                      <span className="tok-str">{arr.map((v) => `"${v}"`).join(', ')}</span>
                      <span className="tok-punct">]{idx < stackEntries.length - 1 ? ',' : ''}</span>
                    </span>
                  </div>
                ))}
                <div className="code-line">
                  <span className="ln">13</span>
                  <span className="code-text tok-punct">{'}'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACHIEVEMENTS & CERTIFICATIONS */}
        <section id="receipts" className="section">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">06 · Credentials</span>
              <h2 className="section-title">Achievements &amp; certifications</h2>
            </div>

            <div className="credentials-grid">
              {RECEIPTS.map((rec) => (
                <article key={rec.id} className="card-surface credential-card">
                  <div className="credential-head">
                    <span className="mono muted">{rec.id}</span>
                    <span className="credential-badge">{rec.stamp}</span>
                  </div>
                  <h3 className="credential-title">{rec.title}</h3>
                  <p className="credential-desc">{rec.description}</p>
                  {rec.link && (
                    <a
                      className="repo-link"
                      href={rec.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>View certificate</span>
                      <ArrowUpRightIcon size={15} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section section--last">
          <div className="container">
            <div className="section-head">
              <span className="section-eyebrow">07 · Contact</span>
              <h2 className="section-title">Get in touch</h2>

            </div>

            <div className="contact-grid">
              <div className="card-surface contact-card">
                <dl className="contact-rows">
                  <div className="contact-row">
                    <dt className="contact-key">Email</dt>
                    <dd className="contact-val">
                      <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                      {renderCopyButton('email', PROFILE.email, 'Copy')}
                    </dd>
                  </div>
                  <div className="contact-row">
                    <dt className="contact-key">Phone</dt>
                    <dd className="contact-val">
                      <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
                      {renderCopyButton('phone', PROFILE.phone, 'Copy')}
                    </dd>
                  </div>
                  <div className="contact-row">
                    <dt className="contact-key">LinkedIn</dt>
                    <dd className="contact-val">
                      <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                        <span>{PROFILE.linkedinDisplay}</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    </dd>
                  </div>
                  <div className="contact-row">
                    <dt className="contact-key">GitHub</dt>
                    <dd className="contact-val">
                      <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                        <span>{PROFILE.githubDisplay}</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="card-surface contact-cta-card">
                <p className="cta-card-eyebrow">Direct message</p>
                <h3 className="cta-card-title">Ready to discuss a role or project?</h3>
                <p className="cta-card-sub">
                  Replies are fast via email or LinkedIn. Every link on this page goes straight to the live profile or repository.
                </p>
                <div className="cta-card-actions">
                  <a href={`mailto:${PROFILE.email}`} className="btn btn--primary">
                    <MailIcon size={16} />
                    <span>Send an email</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => setTermOpen(true)}
                  >
                    <TerminalIcon size={15} />
                    <span>Open CLI (`)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>© 2026 Hitarth Shah</span>
          <div className="footer-links">
            <a href="#top">Back to top</a>
            <button type="button" className="footer-cli-btn" onClick={() => setTermOpen(true)}>
              Terminal (`)
            </button>
          </div>
        </div>
      </footer>

      <div className="sr-only" role="status">
        {copyFeedback && (copyFeedback.copied ? 'Copied to clipboard.' : 'Could not copy to clipboard. Try again.')}
      </div>
      <TerminalModal open={termOpen} onClose={() => setTermOpen(false)} />
    </div>
  );
}
