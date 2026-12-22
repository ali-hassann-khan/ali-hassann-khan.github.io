import { useState } from 'react';
import type { ReactNode } from 'react';
import { profile } from './content';
import type { Project, Publication } from './content';

export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span aria-hidden="true" className="arrow">↗</span><span className="sr-only"> (opens in new tab)</span></a>;
}

function Diagram({ project }: { project: Project }) {
  if (project.image) return <figure className="project-image"><img src={project.image.src} alt={project.image.alt} width="1100" height="720" loading="lazy"/><figcaption>{project.image.caption}</figcaption></figure>;
  return <figure className={'diagram diagram-' + project.slug}>
    <figcaption>System overview</figcaption>
    <div className="diagram-flow" role="img" aria-label={project.diagram.join(' to ')}>
      {project.diagram.map((node, index) => <div className="diagram-step" key={node}>
        {index > 0 && <span className="connector" aria-hidden="true">→</span>}
        <span className="node">{node}</span>
      </div>)}
    </div>
  </figure>;
}

export function ProjectCard({ project }: { project: Project }) {
  return <article className={'project project-' + project.slug} id={project.slug}>
    <Diagram project={project}/>
    <div className="project-body">
      <p className="category">{project.category}</p>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <p className="tags">{project.tags.join(' · ')}</p>
      <p className="project-status">{project.status}</p>
      <details><summary>Project notes</summary><p>{project.detail}</p></details>
      <div className="links">{project.links.map(link => <External key={link.href} href={link.href}>{link.label}</External>)}</div>
    </div>
  </article>;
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
