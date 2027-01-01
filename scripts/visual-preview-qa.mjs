import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const baseURL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const out = process.env.SCREENSHOT_DIR || 'artifacts';
fs.mkdirSync(out, { recursive: true });
const viewports = [
  { name: 'desktop-1366', width: 1366, height: 900 },
  { name: 'laptop-1920', width: 1920, height: 1080 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 }
];
const browser = await chromium.launch({ headless: true });
const failures = [];
const report = { url: baseURL, viewports: [], navigation: [], map: {}, tables: 0, buttons: 0, pageErrors: [] };

try {
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport });
    page.on('pageerror', error => report.pageErrors.push({ viewport: viewport.name, message: error.message }));
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1800);
    const metrics = await page.evaluate(() => ({
      title: document.title,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      bodyHeight: document.body.scrollHeight,
      heading: document.querySelector('#page-overview h1')?.textContent?.trim() || null,
      sidebarVisible: getComputedStyle(document.querySelector('#sidebar')).display !== 'none',
      kpiCount: document.querySelectorAll('#page-overview .kpis .kpi').length
    }));
    await page.screenshot({ path: path.join(out, viewport.name + '.png'), fullPage: true });
    report.viewports.push({ ...viewport, ...metrics, horizontalOverflow: metrics.documentWidth > metrics.viewportWidth + 2 });
    if (!metrics.heading) failures.push(viewport.name + ': Executive Overview heading missing');
    if (metrics.horizontalOverflow) failures.push(viewport.name + ': horizontal overflow');
    if (metrics.kpiCount < 4) failures.push(viewport.name + ': expected four KPI cards');
    if (viewport.width <= 720) {
      const menu = page.locator('#mobilemenu');
      if (await menu.count()) {
        await menu.click();
        const opened = await page.locator('#sidebar').evaluate(el => el.classList.contains('open'));
        if (!opened) failures.push(viewport.name + ': mobile menu did not open');
        await page.keyboard.press('Escape');
      }
    } else {
      for (const key of ['overview','gis','registry','bmn','documents','analytics','governance','assistant']) {
        const nav = page.locator('#sidebar [data-page="' + key + '"]').first();
        if (await nav.count()) {
          await nav.click();
          const active = await page.locator('#page-' + key).evaluate(el => el.classList.contains('active'));
          report.navigation.push({ viewport: viewport.name, page: key, active });
          if (!active) failures.push(viewport.name + ': navigation failed for ' + key);
        }
      }
    }
    if (viewport.width === 1366) {
      report.tables = await page.locator('table').count();
      report.buttons = await page.locator('button:visible').count();
      report.map = await page.evaluate(() => ({
        leafletLoaded: !!window.L,
        overviewMapPresent: !!document.getElementById('overviewMap'),
        mainMapPresent: !!document.getElementById('mainMap')
      }));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(out, 'preview-report.json'), JSON.stringify({ ...report, failures }, null, 2));
console.log(JSON.stringify({ ...report, failures }, null, 2));
if (failures.length || report.pageErrors.length) process.exit(1);
