import { useEffect, useState } from 'react';
import { profile, projects, publications, experience, education } from './content';
import { External, ProjectRow, PublicationRow } from './components';

const nav = [{ label: 'Home', id: 'home' }, { label: 'Work', id: 'work' }, { label: 'Publications', id: 'publications' }, { label: 'About', id: 'about' }];

export default function App() {
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem('ahk-theme') === 'light'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    try { localStorage.setItem('ahk-theme', light ? 'light' : 'dark'); } catch { /* Storage unavailable. */ }
  }, [light]);
  useEffect(() => {
    const scrollToHash = () => {
      const hash = location.hash.slice(1);
      const legacy: Record<string, string> = { '/projects': 'work', '/research/ataraxia': 'ataraxia', '/research/emotion-vectors': 'publications', research: 'publications', projects: 'work', '/': 'home' };
      const target = legacy[hash] ?? hash.split('#').pop() ?? '';
      if (target) requestAnimationFrame(() => document.getElementById(legacy[target] ?? target)?.scrollIntoView());
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="header"><div className="shell header-inner">
      <a href="#home" className="wordmark">Ali Hassan Khan</a>
      <nav aria-label="Primary navigation">{nav.map(item => <a key={item.id} href={'#' + item.id}>{item.label}</a>)}<a href={profile.cv}>CV <span aria-hidden="true">↗</span></a></nav>
      <button type="button" className="theme" onClick={() => setLight(!light)} aria-label={`Switch to ${light ? 'dark' : 'light'} mode`}>{light ? '☾' : '☼'}</button>
    </div></header>
    <main className="shell" id="main" tabIndex={-1}>
      <section className="hero" id="home" aria-labelledby="name">
        <div>
          <h1 id="name">{profile.name}</h1>
          <p className="role">{profile.role}</p>
          <p className="intro">{profile.introduction}</p>
          <div className="links hero-links"><External href={profile.github}>GitHub</External><External href={profile.linkedin}>LinkedIn</External><a href={'mailto:' + profile.email}>Email <span aria-hidden="true" className="arrow">↗</span></a><a href={profile.cv} download>Download CV <span aria-hidden="true" className="arrow">↓</span></a></div>
        </div>
        <aside className="hero-aside"><span className="category">Currently</span><p>Associate AI Engineer<br/>Punjab Information Technology Board</p><p>Research Assistant<br/>FAST-NUCES</p><span className="location">Lahore, Pakistan</span></aside>
      </section>
      <section id="work" className="section" aria-labelledby="work-title"><div className="section-heading"><h2 id="work-title">Selected work</h2><span>Engineering & research</span></div><ol className="project-list" role="list">{projects.map((project, index) => <ProjectRow project={project} index={index} key={project.slug}/>)}</ol></section>
      <section id="publications" className="section" aria-labelledby="pub-title"><div className="section-heading"><h2 id="pub-title">Publications</h2></div>{publications.map(paper => <PublicationRow key={paper.title} paper={paper}/>)}</section>
      <section id="experience" className="section" aria-labelledby="experience-title"><div className="section-heading"><h2 id="experience-title">Experience</h2></div>{experience.map(item => <article className="experience-row" key={item.role}><p className="date">{item.date}</p><div><h3>{item.role}</h3><p className="organization">{item.organization}</p><p>{item.description}</p></div></article>)}</section>
      <section id="about" className="section" aria-labelledby="about-title"><div className="section-heading"><h2 id="about-title">Education & about</h2></div><div className="about-grid"><div><h3>{education.degree}</h3><p className="organization">{education.institution}</p><p className="date">{education.date} · {education.graduation}</p><p>CGPA {education.cgpa}</p><p>Dean's List · {education.honors.join(', ')}</p></div><div><p>I’m interested in representation learning, language model reasoning and building reliable AI systems. My work spans experimental machine learning, inference infrastructure and software engineering.</p></div></div></section>
      <section id="contact" className="section contact" aria-labelledby="contact-title"><div><h2 id="contact-title">Get in touch</h2><a href={'mailto:' + profile.email}>{profile.email}</a></div><div className="links"><External href={profile.github}>GitHub</External><External href={profile.linkedin}>LinkedIn</External><a href={profile.cv}>CV ↗</a></div></section>
    </main>
    <footer className="shell footer"><span>{profile.name}</span><a href="#home">Back to top ↑</a></footer>
  </>;
}
