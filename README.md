# Ali Hassan Khan — portfolio

Static React/TypeScript portfolio built with Vite, hosted at [ali-hassann-khan.github.io](https://ali-hassann-khan.github.io/).

## Development

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

Update projects, publications, experience, education and contact details in `src/content.ts`. All public content is rendered from this file. Project diagrams describe documented system components, and the game image is a capture from the original application. The public CV can be regenerated with Node 22+ and Playwright using `node scripts/generate-cv.mjs` after editing content.

GitHub Actions builds and deploys the static `dist` directory. GitHub Pages uses the repository-root domain with fragment navigation, so sections survive direct reloads. The original Vercel deployment and checkout remain independent.
