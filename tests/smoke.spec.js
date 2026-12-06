import { readFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROOT = process.cwd();

test('home page loads without console errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  const response = await page.goto('/', { waitUntil: 'load' });
  expect(response, 'home page response').not.toBeNull();
  expect(response.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveTitle(/Cosmic Cowboy/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('links and assets resolve', async ({ page, request }) => {
  const response = await page.goto('/', { waitUntil: 'load' });
  expect(response.status()).toBe(200);

  const urls = await page.evaluate(() => {
    const found = new Set();
    const add = (value, base) => {
      if (!value) return;
      const trimmed = value.trim();
      if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('javascript:')) {
        return;
      }
      try {
        found.add(new URL(trimmed, base).href);
      } catch {
        found.add(trimmed);
      }
    };

    document.querySelectorAll('a[href]').forEach((element) => {
      add(element.getAttribute('href'), document.baseURI);
    });
    document.querySelectorAll('img[src], script[src], video[src], audio[src], source[src]').forEach((element) => {
      add(element.getAttribute('src'), document.baseURI);
    });

    const linked = new Set(['stylesheet', 'icon', 'apple-touch-icon', 'preload', 'modulepreload', 'manifest']);
    document.querySelectorAll('link[href]').forEach((element) => {
      const rels = (element.getAttribute('rel') || '').toLowerCase().split(/\s+/);
      if (rels.some((rel) => linked.has(rel))) add(element.getAttribute('href'), document.baseURI);
    });

    for (const sheet of document.styleSheets) {
      let rules;
      try {
        rules = [...sheet.cssRules];
      } catch {
        continue;
      }
      const base = sheet.href || document.baseURI;
      const walk = (ruleList) => {
        for (const rule of ruleList) {
          if (rule.style) {
            const properties = ['background-image', 'background', 'src', 'list-style-image', 'mask-image'];
            for (const property of properties) {
              const value = rule.style.getPropertyValue(property);
              if (!value || !value.includes('url(')) continue;
              for (const match of value.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) {
                add(match[2], base);
              }
            }
          }
          if (rule.cssRules) walk([...rule.cssRules]);
        }
      };
      walk(rules);
    }

    return [...found];
  });

  expect(urls.some((url) => url.includes('/assets/css/styles.css'))).toBe(true);
  expect(urls.some((url) => url.includes('/assets/img/logo.jpg'))).toBe(true);
  expect(urls.some((url) => url.includes('/assets/img/hero-bg.svg'))).toBe(true);

  const pageUrl = new URL(page.url());
  const failures = [];

  for (const url of urls) {
    let target;
    try {
      target = new URL(url);
    } catch {
      failures.push(`${url} -> unreadable URL`);
      continue;
    }

    if (!['http:', 'https:'].includes(target.protocol)) {
      failures.push(`${url} -> unsupported protocol`);
      continue;
    }

    const sameDocument = target.origin === pageUrl.origin
      && target.pathname === pageUrl.pathname
      && target.search === pageUrl.search
      && target.hash;
    if (sameDocument) {
      const id = decodeURIComponent(target.hash.slice(1));
      const exists = await page.evaluate((elementId) => document.getElementById(elementId) !== null, id);
      if (!id || !exists) failures.push(`${url} -> missing #${id}`);
      continue;
    }

    let status = await lookup(request, url);
    const crossOrigin = target.origin !== pageUrl.origin;
    if (crossOrigin && (typeof status !== 'number' || status >= 500)) {
      status = await lookup(request, url);
    }
    if (typeof status !== 'number' || status < 200 || status >= 300) {
      failures.push(`${url} -> ${status}`);
    }
  }

  const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  for (const href of localReadmeTargets(readme)) {
    const file = href.split('#')[0].split('?')[0];
    if (!file) continue;
    const absolute = path.resolve(ROOT, file);
    if (absolute !== ROOT && !absolute.startsWith(`${ROOT}${path.sep}`)) {
      failures.push(`${href} -> path escapes the repository`);
      continue;
    }
    try {
      readFileSync(absolute);
    } catch {
      failures.push(`${href} -> missing file`);
    }
  }

  expect(failures, failures.join('\n')).toEqual([]);
});

test('home page has no WCAG A or AA violations', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();

  const report = results.violations.map((violation) => {
    const nodes = violation.nodes
      .map((node) => `  - ${node.target.join(' ')}: ${node.failureSummary}`)
      .join('\n');
    return `${violation.id}: ${violation.help}\n${nodes}`;
  }).join('\n\n');

  expect(results.violations, report || 'accessibility violations').toEqual([]);
});

async function lookup(request, url) {
  try {
    const response = await request.get(url, { failOnStatusCode: false, timeout: 20_000 });
    return response.status();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

function localReadmeTargets(markdown) {
  const targets = new Set();
  for (const match of markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) targets.add(match[1]);
  for (const match of markdown.matchAll(/\b(?:src|href)="([^"]+)"/g)) targets.add(match[1]);
  return [...targets].filter((href) => !/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith('#'));
}
