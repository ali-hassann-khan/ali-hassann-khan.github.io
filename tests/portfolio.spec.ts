import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { projects } from '../src/content';

const projectNames = ['Ataraxia', 'CacheRLM', 'SwarmFL', 'ITALIX.ai', 'CausalPerturb-Bench', 'Evolving Escape City'];

test('content, verified links and public CV', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Ali Hassan Khan');
  await expect(page.locator('#work .project-title')).toHaveText(projectNames);
  await expect(page.locator('.hero .intro')).toHaveText('I build intelligent systems, explore language models, and work on challenging engineering problems.');
  await expect(page.locator('#work .project-description')).toHaveText([
    'Personalized short-video recommendations through semantic and affective modelling.',
    'An experimental testbed for recursive language model execution and efficient inference.',
    'An open-source framework for federated specialist model collaboration.',
    'Contributing to local-first AI infrastructure, intelligent routing and controlled model adaptation.',
    'Benchmarking causal graphs for genetic perturbation prediction.',
    'An interactive simulation of adaptive, autonomous AI agents.',
  ]);
  await expect(page.locator('#work .project-number')).toHaveText(['01', '02', '03', '04', '05', '06']);
  await expect(page.locator('#work .project-row')).toHaveCount(6);
  await expect(page.locator('#work img, #work svg, #work figure, #work [role="img"], #work details')).toHaveCount(0);
  expect(projects.find(project => project.slug === 'italix')?.detail).toContain('Adapters remain experimental and savings are unmeasured');
  expect(projects.find(project => project.slug === 'causalperturb')?.detail).toContain('Development evidence remains inconclusive');
  await expect(page.locator('#work a[href*="github.com"]')).toHaveCount(6);
  await expect(page.locator('#work')).not.toContainText(/RAG|DocFlow|Developer Memory/);
  await expect(page.locator('#publications .status')).toHaveText(['Published', 'Accepted', 'Accepted']);
  await expect(page.locator('#publications')).not.toContainText(/Submitted|Under review/i);
  const cv = await request.get('/Ali-Hassan-Khan-CV.pdf');
  expect(cv.ok()).toBeTruthy();
  expect(cv.headers()['content-type']).toContain('application/pdf');
  expect((await cv.body()).subarray(0, 5).toString()).toBe('%PDF-');
  expect(errors).toEqual([]);
});

test('navigation, direct reload, legacy route and keyboard access', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Publications' }).click();
  await expect(page).toHaveURL(/#publications$/);
  await page.reload();
  await expect(page.locator('#pub-title')).toBeInViewport();
  await page.goto('/#/research/ataraxia');
  await expect(page.locator('#ataraxia')).toBeInViewport();
  const repository = page.getByRole('link', { name: 'Ataraxia on GitHub (opens in new tab)' });
  await repository.focus();
  await expect(repository).toBeFocused();
  await expect(repository).toHaveAttribute('href', 'https://github.com/ali-hassann-khan/Ataraxia');
  const navigation = page.getByRole('navigation');
  await expect(navigation.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'location');
  await navigation.getByRole('link', { name: 'Experience' }).click();
  await expect(navigation.getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#experience-title')).toBeInViewport();
  await page.locator('#publications').evaluate(section => section.scrollIntoView());
  await expect(navigation.getByRole('link', { name: 'Publications' })).toHaveAttribute('aria-current', 'location');
});

test('theme persists and clipboard citation includes correct status', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.publication').first().getByRole('button').click();
  await expect(page.locator('.publication').first().getByRole('status')).toHaveText('Citation copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Published');
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`responsive and accessibility at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
  });
}

test('reduced motion, fallback theme switching and rapid navigation keep content accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', { value: undefined });
  });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.locator('.name-mask > span').first().evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const section of ['About', 'Work', 'Experience', 'Home']) {
    const link = page.getByRole('navigation').getByRole('link', { name: section, exact: true });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
  await expect(page.locator('.nav-indicator')).toBeVisible();
});

test('rapid theme changes preserve the final choice and scrolling reveals all projects', async ({ page }) => {
  await page.goto('/');
  await page.locator('.theme').evaluate(button => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.evaluate(() => document.getElementById('work')?.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('#work .project-title')).toHaveText(projectNames);
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'location');
});

test('critical portfolio content and links remain available before JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Ali Hassan Khan');
  await expect(page.locator('#work .project-title')).toHaveText(projectNames);
  await expect(page.locator('#publications .publication')).toHaveCount(3);
  await expect(page.locator('#experience .experience-row')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', '/Ali-Hassan-Khan-CV.pdf');
  await expect(page.locator('.theme')).toBeHidden();
  await page.getByRole('navigation').getByRole('link', { name: 'Experience' }).click();
  await expect(page.locator('#experience-title')).toBeInViewport();
  await context.close();
});

test('the project guide follows interrupted pointer movement and keyboard focus', async ({ page }) => {
  await page.goto('/#work');
  const list = page.locator('.project-list');
  const rows = list.locator('.project-row');
  await rows.nth(0).hover();
  await expect(list).toHaveAttribute('data-guide', 'active');
  const first = await list.evaluate(element => element.style.getPropertyValue('--guide-y'));
  await rows.nth(2).hover();
  await rows.nth(1).hover();
  const position = await rows.nth(1).evaluate(element => element.getBoundingClientRect().top - element.parentElement!.getBoundingClientRect().top);
  await expect.poll(() => list.evaluate(element => Number.parseFloat(element.style.getPropertyValue('--guide-y')))).toBeCloseTo(position, 1);
  expect(await list.evaluate(element => element.style.getPropertyValue('--guide-y'))).not.toBe(first);
  await page.mouse.move(5, 100);
  await expect(list).toHaveAttribute('data-guide', 'idle');
  await page.keyboard.press('Tab');
  await rows.nth(4).getByRole('link').first().focus();
  await expect(list).toHaveAttribute('data-guide', 'active');
  const focusedPosition = await rows.nth(4).evaluate(element => element.getBoundingClientRect().top - element.parentElement!.getBoundingClientRect().top);
  await expect.poll(() => list.evaluate(element => Number.parseFloat(element.style.getPropertyValue('--guide-y')))).toBeCloseTo(focusedPosition, 1);
});
