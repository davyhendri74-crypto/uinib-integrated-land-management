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
      kpiCount: document.querySelectorAll('#page-overview .kpis .kpi').length,
      header: (() => {
        const bar = document.querySelector('.topbar');
        const title = document.querySelector('.topbar .institution-title');
        if (!bar || !title) return { visible:false, centerOffset:null };
        const b = bar.getBoundingClientRect(), t = title.getBoundingClientRect();
        return { visible: getComputedStyle(title).display !== 'none' && t.width > 0,
          centerOffset: Math.round(Math.abs((t.left + t.width / 2) - (b.left + b.width / 2))) };
      })()
    }));
    await page.screenshot({ path: path.join(out, viewport.name + '.png'), fullPage: true });
    report.viewports.push({ ...viewport, ...metrics, horizontalOverflow: metrics.documentWidth > metrics.viewportWidth + 2 });
    if (!metrics.heading) failures.push(viewport.name + ': Executive Overview heading missing');
    if (metrics.horizontalOverflow) failures.push(viewport.name + ': horizontal overflow');
    if (metrics.kpiCount < 4) failures.push(viewport.name + ': expected four KPI cards');
    if (viewport.width >= 721 && !metrics.header.visible) failures.push(viewport.name + ': institutional header title is hidden');
    if (viewport.width >= 721 && metrics.header.centerOffset > 24) failures.push(viewport.name + ': institutional header title is not centered (offset ' + metrics.header.centerOffset + 'px)');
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
      // Safe, local-only UI interaction checks. No institutional data writes.
      const modal = page.locator('#parcelModal');
      await page.locator('#sidebar [data-page="registry"]').click();
      await page.locator('#page-registry button[onclick="openParcel()"]').first().click();
      if (!(await modal.evaluate(el => el.classList.contains('open')))) failures.push('parcel modal did not open');
      await page.locator('#parcelModal .modalhead button').first().click();
      if (await modal.evaluate(el => el.classList.contains('open'))) failures.push('parcel modal did not close');

      await page.locator('#sidebar [data-page="overview"]').click();
      await page.locator('#page-overview button[onclick="runIntegrityCheck()"]').first().click();
      const integrityText = await page.locator('#integrityBadge').textContent();
      if (!integrityText || integrityText.includes('Menunggu')) failures.push('integrity check did not update status');

      await page.locator('#sidebar [data-page="bmn"]').click();
      await page.locator('#page-bmn button[onclick*="updateSyntheticDecision"]').first().click();
      const decisionStatus = await page.locator('#decisionStatus01').textContent();
      if (!decisionStatus || decisionStatus.includes('Belum dimulai')) failures.push('local decision simulation did not update');
      await page.locator('#page-bmn button[onclick="resetSyntheticDecisions()"]').click();
      if (!(await page.locator('#decisionStatus01').textContent()).includes('Belum dimulai')) failures.push('local decision simulation reset failed');

      await page.evaluate(() => advanceSyntheticWorkflow('DEMO-TNH-001','document'));
      if (!(await page.locator('#demoDoc001').textContent()).includes('Selesai')) failures.push('local workflow document step failed');
      await page.locator('#sidebar [data-page="registry"]').click();
      await page.locator('#page-registry button[onclick="resetSyntheticWorkflow()"]').click();
      if (!(await page.locator('#demoDoc001').textContent()).includes('Menunggu')) failures.push('local workflow reset failed');

      const backupResult = await page.evaluate(() => {
        if (typeof window.exportBackup !== 'function') return { ok:false, reason:'exportBackup function unavailable' };
        const before = document.querySelectorAll('a[download]').length;
        window.exportBackup();
        const after = document.querySelectorAll('a[download]').length;
        return { ok:true, downloadLinkCreated: after > before };
      });
      if (!backupResult.ok) failures.push('backup export function unavailable');
      report.safeInteractions = { parcelModal: true, integrityCheck: integrityText, localDecisionSimulation: true, localWorkflowSimulation: true, backupExport: backupResult };
      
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
