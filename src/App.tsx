import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigationIndicator, useProjectGuide, useScrollReveals } from './motion';
import { profile, projects, publications, experience, education } from './content';
import { External, ProjectRow, PublicationRow } from './components';

const nav = [{ label: 'Home', id: 'home' }, { label: 'Work', id: 'work' }, { label: 'Publications', id: 'publications' }, { label: 'Experience', id: 'experience' }, { label: 'About', id: 'about' }];

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [light, setLight] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const projectListRef = useRef<HTMLOListElement>(null);
  const desiredLight = useRef(light);
  const themeTransition = useRef<ViewTransition | null>(null);
  useNavigationIndicator(navRef, activeSection);
  useScrollReveals();
  useProjectGuide(projectListRef);

  // Initial markup matches the static render; restore the saved theme before paint.
  useLayoutEffect(() => {
    let savedLight = false;
    try { savedLight = localStorage.getItem('ahk-theme') === 'light'; } catch { /* Storage unavailable. */ }
    desiredLight.current = savedLight;
    document.documentElement.dataset.theme = savedLight ? 'light' : 'dark';
    setLight(savedLight);
    document.documentElement.dataset.interactive = 'true';
    return () => { delete document.documentElement.dataset.interactive; };
  }, []);

  const applyTheme = (value: boolean) => {
    document.documentElement.dataset.theme = value ? 'light' : 'dark';
    setLight(value);
  };

  function toggleTheme(button: HTMLButtonElement) {
    const next = !desiredLight.current;
    desiredLight.current = next;
    try { localStorage.setItem('ahk-theme', next ? 'light' : 'dark'); } catch { /* Storage unavailable. */ }
    if (themeTransition.current) {
      themeTransition.current.skipTransition();
      applyTheme(next);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.startViewTransition) {
      applyTheme(next);
      return;
    }

    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-radius', `${radius}px`);
    const transition = document.startViewTransition(() => {
      flushSync(() => applyTheme(desiredLight.current));
    });
    themeTransition.current = transition;
    // A skipped transition can reject its ready promise.
    void transition.ready.catch(() => {});
    void transition.finished.catch(() => {}).finally(() => {
      if (themeTransition.current === transition) {
        themeTransition.current = null;
        ['--theme-x', '--theme-y', '--theme-radius'].forEach(property => root.style.removeProperty(property));
      }
    });
  }
  useEffect(() => () => { themeTransition.current?.skipTransition(); }, []);

  useEffect(() => {
    let frame = 0;
    const scrollToHash = (initial = false) => {
      cancelAnimationFrame(frame);
      const hash = location.hash.slice(1);
      const legacy: Record<string, string> = { '/projects': 'work', '/research/ataraxia': 'ataraxia', '/research/emotion-vectors': 'publications', research: 'publications', projects: 'work', '/': 'home' };
      const fragment = hash.split('#').pop() ?? '';
      const target = legacy[hash] ?? legacy[fragment] ?? fragment;
      // The browser already handles normal anchor navigation. Only restore the
      // initial location and translate old portfolio fragments here.
      if (!target || (!initial && hash === target)) return;
      frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({
        behavior: initial ? 'instant' : 'auto',
      }));
    };
    const hashChanged = () => scrollToHash();
    scrollToHash(true);
    window.addEventListener('hashchange', hashChanged);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', hashChanged);
    };
  }, []);

  useEffect(() => {
    const updateActiveSection = () => {
      const headerBottom = document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0;
      const threshold = headerBottom + 40;
      const current = nav.filter(item => {
        const section = document.getElementById(item.id);
        return section !== null && section.getBoundingClientRect().top <= threshold;
      }).at(-1);
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActiveSection(atBottom ? 'about' : current?.id ?? 'home');
    };
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateActiveSection();
      });
    };
    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="header"><div className="shell header-inner">
      <a href="#home" className="wordmark">Ali Hassan Khan</a>
      <nav ref={navRef} aria-label="Primary navigation">{nav.map(item => <a key={item.id} href={'#' + item.id} aria-current={activeSection === item.id ? 'location' : undefined}>{item.label}</a>)}<a href={profile.cv}>CV <span aria-hidden="true" className="arrow">↗</span></a><span className="nav-indicator" aria-hidden="true"/></nav>
      <button type="button" className="theme" onClick={event => toggleTheme(event.currentTarget)} aria-label={`Switch to ${light ? 'dark' : 'light'} mode`}><span key={String(light)} className="theme-glyph" aria-hidden="true">{light ? '☾' : '☼'}</span></button>
    </div></header>
    <main className="shell" id="main" tabIndex={-1}>
      <section className="hero" id="home" aria-labelledby="name">
        <div>
          <h1 id="name">{profile.name.split(' ').map((word, index) => <span key={word} className="name-piece">{index > 0 && ' '}<span className="name-mask"><span>{word}</span></span></span>)}</h1>
          <p className="role">{profile.role}</p>
          <p className="intro">{profile.introduction}</p>
          <div className="links hero-links"><External href={profile.github}>GitHub</External><External href={profile.linkedin}>LinkedIn</External><a href={'mailto:' + profile.email}>Email <span aria-hidden="true" className="arrow">↗</span></a><a href={profile.cv} download>Download CV <span aria-hidden="true" className="arrow arrow-down">↓</span></a></div>
        </div>
        <aside className="hero-aside"><span className="category">Currently</span><p>Associate AI Engineer<br/>Punjab Information Technology Board</p><p>Research Assistant<br/>FAST-NUCES</p><span className="location">Lahore, Pakistan</span></aside>
      </section>
      <section id="work" className="section" aria-labelledby="work-title"><div className="section-heading"><h2 id="work-title">Selected work</h2></div><ol ref={projectListRef} className="project-list" role="list">{projects.map((project, index) => <ProjectRow project={project} index={index} key={project.slug}/>)}</ol></section>
      <section id="publications" className="section" aria-labelledby="pub-title"><div className="section-heading"><h2 id="pub-title">Publications</h2></div>{publications.map(paper => <PublicationRow key={paper.title} paper={paper}/>)}</section>
      <section id="experience" className="section" aria-labelledby="experience-title"><div className="section-heading"><h2 id="experience-title">Experience</h2></div>{experience.map(item => <article className="experience-row" key={item.role}><p className="date">{item.date}</p><div><h3>{item.role}</h3><p className="organization">{item.organization}</p><p>{item.description}</p></div></article>)}</section>
      <section id="about" className="section" aria-labelledby="about-title"><div className="section-heading"><h2 id="about-title">Education & about</h2></div><div className="about-grid"><div><h3>{education.degree}</h3><p className="organization">{education.institution}</p><p className="date">{education.date} · {education.graduation}</p><p>CGPA {education.cgpa}</p><p>Dean's List · {education.honors.join(', ')}</p></div><div><p>I’m interested in representation learning, language model reasoning and building reliable AI systems. My work spans experimental machine learning, inference infrastructure and software engineering.</p></div></div></section>
      <section id="contact" className="section contact" aria-labelledby="contact-title"><div><h2 id="contact-title">Get in touch</h2><a href={'mailto:' + profile.email}>{profile.email}</a></div><div className="links"><External href={profile.github}>GitHub</External><External href={profile.linkedin}>LinkedIn</External><a href={profile.cv}>CV ↗</a></div></section>
    </main>
    <footer className="shell footer"><span>{profile.name}</span><a href="#home">Back to top <span aria-hidden="true" className="arrow arrow-up">↑</span></a></footer>
  </>;
}
