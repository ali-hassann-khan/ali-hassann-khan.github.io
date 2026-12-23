import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

// Use the same component tree for the static HTML and client hydration.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const markup = renderToString(createElement(App));
  const path = new URL('../dist/index.html', import.meta.url);
  const html = await readFile(path, 'utf8');
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Portfolio root was missing from the built HTML.');
  await writeFile(path, html.replace(root, () => `<div id="root">${markup}</div>`));
  console.log('Portfolio HTML rendered for static hosting.');
} finally {
  await vite.close();
}
