import { useState } from 'react';
import type { ReactNode } from 'react';
import { profile } from './content';
import type { Project, Publication } from './content';

export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span aria-hidden="true" className="arrow">↗</span><span className="sr-only"> (opens in new tab)</span></a>;
}

export function ProjectRow({ project, index }: { project: Project; index: number }) {
  return <li className="project-row" id={project.slug}>
    <span className="project-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
    <h3 className="project-name">{project.name}</h3>
    <div className="project-summary">
      <p className="project-description">{project.description}</p>
      <p className="project-tags">{project.tags.join(' · ')}</p>
    </div>
    <div className="project-links">
      {project.links.map(link => <External key={link.href} href={link.href}>{link.label}<span className="sr-only"> for {project.name}</span></External>)}
    </div>
  </li>;
}

export function PublicationRow({ paper }: { paper: Publication }) {
  const [copied, setCopied] = useState('');
  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(`${paper.authors.join(', ')}. ${paper.title}. ${paper.venue}. ${paper.detail ?? ''} ${paper.status}.`);
      setCopied('Citation copied');
    } catch {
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
      <div className="links">{paper.links.map(link => <External key={link.href} href={link.href}>{link.label}</External>)}<button type="button" onClick={copyCitation} aria-label={`Copy citation for ${paper.title}`}>{copied === 'Citation copied' ? 'Copied' : 'Copy citation'}</button><span className="copy-feedback" role="status">{copied}</span></div>
    </div>
  </article>;
}
