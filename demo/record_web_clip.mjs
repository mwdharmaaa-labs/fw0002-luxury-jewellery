import { createRequire } from 'node:module';
import path from 'node:path';
import { createFrameRecorder, VIRTUAL_CLOCK_INIT_SCRIPT } from './virtual_clock.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4192';
const OUT_DIR = process.env.OUT_DIR || '/out';
const FRAMES_DIR = path.join(OUT_DIR, '.frames-web');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const PROFILE = process.env.PROFILE || 'landscape';
const IS_LONG = PROFILE === 'landscape';
const VIEW_W = Number(process.env.VIEW_W || (IS_LONG ? 1920 : 1080));
const VIEW_H = Number(process.env.VIEW_H || (IS_LONG ? 1080 : 1440));
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);

async function installCursorOverlay(page) {
  await page.evaluate(() => {
    if (document.getElementById('__demo_cursor')) return;
    const style = document.createElement('style');
    style.textContent = `
      #__demo_cursor {
        position: fixed; left: 50%; top: 50%; width: 24px; height: 24px;
        z-index: 99999; pointer-events: none; transform: translate(-3px, -3px);
        filter: drop-shadow(0 3px 8px rgba(0,0,0,0.6));
      }
      #__demo_ripple {
        position: fixed; width: 14px; height: 14px; border-radius: 9999px;
        border: 2.5px solid #dfc285; z-index: 99998; pointer-events: none;
        transform: translate(-50%, -50%) scale(0.4); opacity: 0;
      }
      #__demo_wm {
        position: fixed; left: 24px; bottom: 20px; z-index: 99997;
        padding: 5px 12px; border-radius: 9999px;
        border: 1px solid rgba(223,194,133,0.28); background: rgba(6,22,16,0.78);
        color: rgba(248,243,232,0.92); font-family: ui-monospace, monospace;
        font-size: 12.5px; font-weight: 500; letter-spacing: 0.05em; pointer-events: none;
      }
    `;
    document.head.appendChild(style);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = '__demo_cursor';
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = '<path d="M4 3l14 10-6.2 1.1L9.5 21 4 3z" fill="#f8f3e8" stroke="#061610" stroke-width="1.6" stroke-linejoin="round" />';
    const ripple = document.createElement('div');
    ripple.id = '__demo_ripple';
    const wm = document.createElement('div');
    wm.id = '__demo_wm';
    wm.textContent = 'mwdharmaaa';
    document.body.append(svg, ripple, wm);
    window.__cursorPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  });
}

async function moveAndClick(page, recorder, selector, click = true, moveMs = 460) {
  const loc = page.locator(selector).first();
  await loc.scrollIntoViewIfNeeded();
  await recorder.advance(160);
  const box = await loc.boundingBox();
  if (!box) return;
  const tx = box.x + box.width / 2;
  const ty = box.y + box.height / 2;

  const start = await page.evaluate(() => window.__cursorPos || { x: 400, y: 400 });
  const steps = Math.max(1, Math.round(moveMs / recorder.frameMs));
  for (let i = 1; i <= steps; i += 1) {
    const p = 1 - Math.pow(1 - i / steps, 3);
    const x = start.x + (tx - start.x) * p;
    const y = start.y + (ty - start.y) * p;
    await page.evaluate(
      ({ x, y }) => {
        const cur = document.getElementById('__demo_cursor');
        if (cur) { cur.style.left = `${x}px`; cur.style.top = `${y}px`; }
        window.__cursorPos = { x, y };
      },
      { x, y },
    );
    await recorder.advance(recorder.frameMs);
  }

  if (click) {
    await page.evaluate(({ x, y }) => {
      const r = document.getElementById('__demo_ripple');
      if (!r) return;
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      r.style.opacity = '1';
      r.style.transform = 'translate(-50%, -50%) scale(0.5)';
      const t0 = performance.now();
      const anim = (now) => {
        const p = Math.min(1, (now - t0) / 380);
        r.style.opacity = String((1 - p).toFixed(2));
        r.style.transform = `translate(-50%, -50%) scale(${(0.5 + p * 4.2).toFixed(2)})`;
        if (p < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }, { x: tx, y: ty });
    await loc.click();
    await recorder.advance(420);
  }
}

async function smoothScrollTo(page, recorder, targetY, durationMs = 1100) {
  const startY = await page.evaluate(() => window.scrollY);
  const clamped = await page.evaluate(
    (y) => Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight)),
    targetY,
  );
  const steps = Math.max(1, Math.round(durationMs / recorder.frameMs));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const y = startY + (clamped - startY) * e;
    await page.evaluate((scrollY) => window.scrollTo({ top: scrollY, behavior: 'instant' }), y);
    await recorder.advance(recorder.frameMs);
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  const context = await browser.newContext({
    viewport: { width: VIEW_W, height: VIEW_H },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(VIRTUAL_CLOCK_INIT_SCRIPT);

  const client = await context.newCDPSession(page);
  const recorder = await createFrameRecorder({
    page,
    client,
    framesDir: FRAMES_DIR,
    stillsDir: STILLS_DIR,
    fps: VIDEO_FPS,
    quality: 90,
  });

  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForSelector('article');

  // Save clean hero frame for the hook's pull-back transition!
  await page.screenshot({ path: path.join(OUT_DIR, '.web-hero.png'), type: 'png' });

  await installCursorOverlay(page);
  await recorder.advance(950);
  await recorder.saveStill('web-01-hero');

  // Scroll briskly to collections
  const collectionsY = await page.evaluate(() => {
    const el = document.getElementById('collections');
    return el ? el.getBoundingClientRect().top + window.scrollY - 60 : 900;
  });
  await smoothScrollTo(page, recorder, collectionsY, IS_LONG ? 1400 : 1000);
  await recorder.advance(450);
  await recorder.saveStill('web-02-collection');

  // Filter by Rings
  await moveAndClick(page, recorder, 'section#collections button:has-text("Rings")', true, 440);
  await recorder.advance(550);

  // Open Veridian Step-Cut Solitaire modal
  await moveAndClick(page, recorder, 'article button:has-text("Details")', true, 420);
  await page.waitForSelector('[data-testid="carat-tier-2"]');
  await recorder.advance(600);
  await recorder.saveStill('web-03-modal-open');

  // Click 4.21 ct tier -> price jumps live $14,800 -> $33,300
  await moveAndClick(page, recorder, '[data-testid="carat-tier-2"]', true, 460);
  await recorder.advance(900);
  await recorder.saveStill('web-04-carat-selected');

  // Add to bag -> Cart Drawer opens with $33,300
  await moveAndClick(page, recorder, 'div[role="dialog"] button:has-text("Add to Bag")', true, 460);
  await page.waitForSelector('aside h2:has-text("Your Bag")');
  await recorder.advance(1100);
  await recorder.saveStill('web-05-cart-drawer');

  // Close cart drawer
  await moveAndClick(page, recorder, 'button[aria-label="Close shopping bag"]', true, 360);
  await recorder.advance(350);

  // Scroll to Atelier section
  const atelierY = await page.evaluate(() => {
    const el = document.getElementById('atelier');
    return el ? el.getBoundingClientRect().top + window.scrollY - 60 : 1800;
  });
  await smoothScrollTo(page, recorder, atelierY, IS_LONG ? 1200 : 880);
  await recorder.advance(850);
  await recorder.saveStill('web-06-atelier');

  // Scroll to Private Salon & Footer
  const footerY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  await smoothScrollTo(page, recorder, footerY, IS_LONG ? 1300 : 950);
  await recorder.advance(900);
  await recorder.saveStill('web-07-footer');

  if (IS_LONG) {
    // Scroll back up to show All Pieces & Hero cleanly
    await smoothScrollTo(page, recorder, collectionsY, 1000);
    await moveAndClick(page, recorder, 'section#collections button:has-text("All Pieces")', true, 400);
    await recorder.advance(900);
    await smoothScrollTo(page, recorder, 0, 900);
    await recorder.advance(600);
  }

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Web clip (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Web clip failed:', err);
  process.exit(1);
});
