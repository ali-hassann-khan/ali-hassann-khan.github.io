import { chromium } from 'playwright';
import { profile, projects, publications, experience, education } from '../src/content.ts';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${profile.name} — CV</title><style>
  body { font: 10.25pt/1.35 Arial, sans-serif; color: #222; margin: 0; }
  h1 { font-size: 25pt; margin: 0 0 2pt; } h2 { font-size: 13pt; border-bottom: 1px solid #aaa; padding-bottom: 3pt; margin: 14pt 0 7pt; }
  h3 { margin: 0; font-size: 11pt; } p { margin: 1pt 0 4pt; } a { color: #222; } .entry { break-inside: avoid; margin-bottom: 6pt; }
  .date { float: right; font-size: 9pt; color: #555; } .contact { font-size: 9pt; } .page-two { break-before: page; } 
  </style></head><body><h1>${profile.name}</h1><p>AI &amp; Software Engineer · Lahore, Pakistan</p>
  <p class="contact"><a href="mailto:${profile.email}">${profile.email}</a> · <a href="${profile.github}">GitHub</a> · <a href="${profile.linkedin}">LinkedIn</a> · <a href="https://ali-hassann-khan.github.io/">Portfolio</a></p>
  <h2>Education</h2><div class="entry"><span class="date">${education.date}</span><h3>${education.degree}</h3><p>${education.institution} · ${education.graduation} · CGPA ${education.cgpa}</p></div>
  <h2>Experience</h2>${experience.map(item => `<div class="entry"><span class="date">${escape(item.date)}</span><h3>${escape(item.role)}</h3><p>${escape(item.organization)}</p><p>${escape(item.description)}</p></div>`).join('')}
  <h2>Publications</h2>${publications.map(paper => `<div class="entry"><h3>${escape(paper.title)}</h3><p>${escape(paper.authors.join(', '))}</p><p>${escape(paper.status)} · ${escape(paper.venue)}</p>${paper.detail ? `<p>${escape(paper.detail)}</p>` : ''}${paper.links.map(link => `<a href="${link.href}">${escape(link.label)}</a>`).join(' · ')}</div>`).join('')}
  <div class="page-two"><h1 style="font-size:18pt">${profile.name}</h1><h2>Selected Projects</h2>${projects.map(project => `<div class="entry"><h3><a href="${project.links[0].href}">${escape(project.name)}</a></h3><p>${escape(project.description)}</p><p>${escape(project.detail)}</p></div>`).join('')}
  <h2>Technical Skills</h2><p>Python, C/C++, SQL, React, Node.js, FastAPI, PyTorch, TensorFlow, Hugging Face, scikit-learn, MongoDB, MLX, fine-tuning.</p>
  <h2>Honors &amp; Activities</h2><p>Dean’s List — ${education.honors.join(', ')}</p><p>Vice President — Character Building Society, FAST-NUCES</p><p>Board Member — Data Science Society, FAST-NUCES</p></div></body></html>`);
  await page.pdf({ path: 'public/Ali-Hassan-Khan-CV.pdf', format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '16mm', right: '16mm' }, tagged: true });
} finally {
  await browser.close();
}
