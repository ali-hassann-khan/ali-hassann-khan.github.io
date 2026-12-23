import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { profile } from './content';
import type { Project, Publication } from './content';

export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span aria-hidden="true" className="arrow arrow-roll"><span>↗</span></span><span className="sr-only"> (opens in new tab)</span></a>;
}

export function ProjectRow({ project, index }: { project: Project; index: number }) {
  const [repository, ...resources] = project.links;
  return <li className="project-row" id={project.slug}>
    <span className="project-number" aria-hidden="true"><span className="project-index-mask" data-number={String(index + 1).padStart(2, '0')}><span>{String(index + 1).padStart(2, '0')}</span></span></span>
    <h3 className="project-name">
      <External href={repository.href}><span className="project-title">{project.name}</span><span className="sr-only"> on GitHub</span></External>
    </h3>
    <div className="project-summary">
      <p className="project-description">{project.summary}</p>
      <div className="project-meta">
        <p className="project-tags">{project.tags.slice(0, 3).join(' · ')}</p>
        {resources.length > 0 && <div className="project-links">
          {resources.map(link => <External key={link.href} href={link.href}>{link.label}<span className="sr-only"> for {project.name}</span></External>)}
        </div>}
      </div>
    </div>
  </li>;
}

export function PublicationRow({ paper }: { paper: Publication }) {
  const [copied, setCopied] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(`${paper.authors.join(', ')}. ${paper.title}. ${paper.venue}. ${paper.detail ?? ''} ${paper.status}.`);
      setCopied('Citation copied');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(''), 2400);
    } catch {
      clearTimeout(timer.current);
      setCopied('Select the citation text to copy.');
    }
  }
  return <article className="publication">
    <div className={'status ' + paper.status.toLowerCase()}><span aria-hidden="true" />{paper.status}</div>
    <div>
      <h3>{paper.title}</h3>
      <p className="authors">{paper.authors.map((author, index) => <span key={author}>{index > 0 && ', '}{author === profile.name ? <strong>{author}</strong> : author}</span>)}</p>
      <p className="venue">{paper.venue}</p>
      {paper.detail && <p className="venue">{paper.detail}</p>}
      <div className="links">{paper.links.map(link => <External key={link.href} href={link.href}>{link.label}</External>)}<button type="button" className="copy-button" onClick={copyCitation} aria-label={`Copy citation for ${paper.title}`}><span key={copied === 'Citation copied' ? 'copied' : 'copy'} className="copy-label">{copied === 'Citation copied' ? 'Copied ✓' : 'Copy citation'}</span></button><span className={copied === 'Citation copied' ? 'sr-only' : 'copy-feedback'} role="status">{copied}</span></div>
    </div>
  </article>;
}
