import { createRequire } from 'node:module';
import path from 'node:path';
import {
  clickWithRipple,
  smoothPause,
  waitFrames,
  zoomIn,
  zoomOut,
} from './actor.mjs';
import { CAMERA_INIT_SCRIPT } from './camera_runtime.mjs';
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

async function scrollToY(page, recorder, y, durationMs = 1100) {
  await page.evaluate(
    ({ dest, dur }) => window.__lensCam.smoothScrollTo(dest, dur, 'sine'),
    { dest: y, dur: durationMs },
  );
  await recorder.advance(durationMs + 80);
}

async function scrollToSection(page, recorder, id, offset = 60, durationMs = 1100) {
  const y = await page.evaluate(
    ({ secId, off }) => {
      const el = document.getElementById(secId);
      if (!el) return 0;
      const host = document.getElementById('lens-screen-scroll') || document.documentElement;
      const hostRect = host.getBoundingClientRect();
      const top = el.getBoundingClientRect().top - hostRect.top + host.scrollTop - off;
      return Math.max(0, Math.min(top, host.scrollHeight - host.clientHeight));
    },
    { secId: id, off: offset },
  );
  await scrollToY(page, recorder, y, durationMs);
}

async function tagTargetByText(page, selector, text, tag) {
  const ok = await page.evaluate(
    ({ sel, txt, t }) => {
      const nodes = Array.from(document.querySelectorAll(sel));
      const match = nodes.find((n) => (n.textContent || '').trim().toLowerCase().includes(txt.toLowerCase()));
      if (!match) return false;
      match.setAttribute('data-cam', t);
      return true;
    },
    { sel: selector, txt: text, t: tag },
  );
  if (!ok) {
    throw new Error(`Could not find ${selector} containing "${text}"`);
  }
  return `[data-cam="${tag}"]`;
}

async function typeInto(page, recorder, selector, text, charMs = 36) {
  const loc = page.locator(selector).first();
  await loc.focus();
  for (let i = 1; i <= text.length; i += 1) {
    await loc.fill(text.slice(0, i));
    await recorder.advance(charMs);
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
  await page.addInitScript(CAMERA_INIT_SCRIPT);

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

  // Capture clean unscaled hero frame for hook pull-back transition
  await page.screenshot({ path: path.join(OUT_DIR, '.web-hero.png'), type: 'png' });

  await page.evaluate(() => {
    window.__lensCam.init();
    window.__lensCam.setRestPose(
      { rigScale: 1, rx: 0, ry: 0, rz: 0, rigX: 0, rigY: 0, screenScale: 1, tx: 0, ty: 0 },
      true,
    );
  });
  await waitFrames(page, 4);

  // 1. Start already mid-scroll to seamlessly match the hook's outgoing motion!
  await recorder.saveStill('web-01-hero');

  // 2. Natural readable top-to-bottom scroll all the way to the footer, then smoothly back up
  const maxScrollY = await page.evaluate(() => {
    const metrics = window.__lensCam.getScrollMetrics();
    window.scrollTo({ top: 100, behavior: 'instant' });
    return metrics.maxScroll;
  });
  await page.evaluate(
    ({ dest, dur }) => window.__lensCam.smoothScrollTo(dest, dur, 'inout'),
    { dest: maxScrollY, dur: IS_LONG ? 2300 : 2100 },
  );
  await recorder.advance(IS_LONG ? 2340 : 2140);
  await smoothPause(recorder, 350);

  // Scroll smoothly back up to Category Strip ("Curated by silhouette")
  await scrollToY(page, recorder, IS_LONG ? 700 : 660, IS_LONG ? 1450 : 1250);
  await smoothPause(recorder, 280);

  // Zoom in onto Rings category card, then pan horizontally across all 5 cards (including peeking High Jewellery)
  const catRings = await tagTargetByText(page, 'section button', 'Architectural solitaires', 'cat-rings');
  const catHigh = await tagTargetByText(page, 'section button', 'One-of-one collars', 'cat-high');
  await zoomIn(page, recorder, catRings, IS_LONG ? 1.82 : 1.65, 520, 0.5);
  await smoothPause(recorder, 320);
  await recorder.saveStill('web-01b-cat-rings-zoom');
  // Scroll carousel so High Jewellery is fully shown while Signets still peeks off the right edge
  await page.evaluate(() => {
    const scroller = document.querySelector('[data-testid="category-carousel"]');
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const target = Math.max(0, Math.round(maxScroll * 0.42));
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 900);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      scroller.scrollLeft = target * e;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await zoomIn(page, recorder, catHigh, IS_LONG ? 1.82 : 1.65, 1300, 0.5);
  await smoothPause(recorder, 360);
  await recorder.saveStill('web-01c-cat-high-zoom');
  await zoomOut(page, recorder, 480);
  await smoothPause(recorder, 300);

  // 3. Scroll smoothly to Collections (no repetitive category-button clicks)
  await scrollToSection(page, recorder, 'collections', 60, 1050);
  await smoothPause(recorder, 1100);
  await recorder.saveStill('web-02-collection');

  // One clean sort demonstration (zoom in -> select -> zoom out)
  await zoomIn(page, recorder, 'select[aria-label="Sort collection"]', IS_LONG ? 1.62 : 1.48, 480, 0.38);
  await page.locator('select[aria-label="Sort collection"]').selectOption('price_desc');
  await smoothPause(recorder, 600);
  await zoomOut(page, recorder, 460);
  await smoothPause(recorder, 850);

  // Reset sort to Featured
  await page.locator('select[aria-label="Sort collection"]').selectOption('featured');
  await smoothPause(recorder, 500);

  // 4. Scroll using real #lens-screen-scroll host directly onto Veridian Step-Cut Solitaire RING card
  const ringCardY = await page.evaluate(() => {
    const articles = Array.from(document.querySelectorAll('article'));
    const card = articles.find((a) => (a.textContent || '').includes('Veridian Step-Cut Solitaire'));
    if (!card) return 0;
    const host = document.getElementById('lens-screen-scroll') || document.documentElement;
    const hostRect = host.getBoundingClientRect();
    const top = card.getBoundingClientRect().top - hostRect.top + host.scrollTop - 100;
    return Math.max(0, Math.min(top, host.scrollHeight - host.clientHeight));
  });
  await scrollToY(page, recorder, ringCardY, 720);
  await smoothPause(recorder, 220);
  const detailsBtn = await page.evaluate(() => {
    const articles = Array.from(document.querySelectorAll('article'));
    const card = articles.find((a) => (a.textContent || '').includes('Veridian Step-Cut Solitaire'));
    if (!card) return null;
    const btn = Array.from(card.querySelectorAll('button')).find((b) =>
      (b.textContent || '').trim().toLowerCase().includes('details'),
    );
    if (!btn) return null;
    btn.setAttribute('data-cam', 'btn-ring-details');
    return '[data-cam="btn-ring-details"]';
  });
  if (!detailsBtn) {
    throw new Error('Could not find Details button inside Veridian Step-Cut Solitaire card');
  }
  await zoomIn(page, recorder, detailsBtn, IS_LONG ? 1.55 : 1.42, 480, 0.56);
  await recorder.saveStill('web-02b-ring-card-target');
  await clickWithRipple(page, recorder, detailsBtn);
  await page.waitForSelector('[data-testid="carat-tier-2"]');
  await smoothPause(recorder, 380);
  await zoomOut(page, recorder, 460);
  await smoothPause(recorder, 700);
  await recorder.saveStill('web-03-modal-open');

  // 5. Zoom in to Carat Weight selector -> click 4.21 ct (price jumps $14,800 -> $33,300)
  await zoomIn(page, recorder, '[data-testid="carat-tier-2"]', IS_LONG ? 1.72 : 1.58, 540, 0.52);
  await clickWithRipple(page, recorder, '[data-testid="carat-tier-2"]');
  await smoothPause(recorder, 950);
  await recorder.saveStill('web-04-carat-selected');

  // Zoom to Add to Bag -> click -> modal closes cleanly (shows navbar BAG badge increment to 1!)
  const addBtn = await tagTargetByText(page, 'div[role="dialog"] button', 'Add to Bag', 'btn-add-bag');
  await zoomIn(page, recorder, addBtn, IS_LONG ? 1.58 : 1.46, 480, 0.65);
  await clickWithRipple(page, recorder, addBtn);
  await page.waitForFunction(() => !document.querySelector('div[role="dialog"]'));
  await zoomOut(page, recorder, 420);
  await smoothPause(recorder, 260);

  // Zoom directly into navbar Bag button -> click with ripple -> Your Bag drawer opens!
  await zoomIn(page, recorder, 'header button[aria-label^="Open shopping bag"]', IS_LONG ? 1.85 : 1.7, 500, 0.14);
  await smoothPause(recorder, 260);
  await clickWithRipple(page, recorder, 'header button[aria-label^="Open shopping bag"]');
  await page.waitForSelector('aside li');
  await smoothPause(recorder, 420);

  // 6. Cart Drawer exact choreography (zero blank gap):
  //    (a) Zoom into top (Your Bag header + item card showing 4.21 ct / $33,300)
  await zoomIn(page, recorder, 'aside li', IS_LONG ? 1.55 : 1.44, 560, 0.28);
  await smoothPause(recorder, 1000);
  await recorder.saveStill('web-05a-cart-top');

  //    (b) WHILE STILL ZOOMED IN, glide straight down to Subtotal / Total / Proceed to Checkout
  const checkoutBtn = await tagTargetByText(page, 'aside button', 'Proceed to Checkout', 'btn-checkout');
  await zoomIn(page, recorder, checkoutBtn, IS_LONG ? 1.55 : 1.44, 650, 0.72);
  await smoothPause(recorder, 950);
  await recorder.saveStill('web-05b-cart-bottom');

  //    (c) Click Proceed to Checkout and pull camera out simultaneously for a buttery-smooth transition
  await clickWithRipple(page, recorder, checkoutBtn);
  await page.evaluate(() => window.__lensCam.resetCamera(680));
  await page.waitForSelector('div[role="dialog"] h2');
  await recorder.advance(760);
  await smoothPause(recorder, 420);
  await recorder.saveStill('web-05c-checkout-modal');

  //    (d) Zoom into Complete Reservation form, type every field live, and submit real SQLite order!
  await zoomIn(page, recorder, 'div[role="dialog"] form', IS_LONG ? 1.28 : 1.22, 480, 0.5);
  await typeInto(page, recorder, 'div[role="dialog"] input[placeholder="Elena Hartono"]', 'Elena Hartono', 28);
  await typeInto(page, recorder, 'div[role="dialog"] input[type="email"]', 'elena@veral.ch', 24);
  await typeInto(
    page,
    recorder,
    'div[role="dialog"] input[placeholder="Street address, suite, or residence"]',
    '12 Jalan Sudirman',
    22,
  );
  const locInputs = page.locator('div[role="dialog"] input:not([placeholder]):not([type="email"])');
  const cityFields = ['Jakarta', 'Indonesia', '10220'];
  for (let i = 0; i < cityFields.length; i += 1) {
    const field = locInputs.nth(i);
    await field.focus();
    for (let j = 1; j <= cityFields[i].length; j += 1) {
      await field.fill(cityFields[i].slice(0, j));
      await recorder.advance(24);
    }
  }
  await typeInto(
    page,
    recorder,
    'div[role="dialog"] textarea',
    'Sealed box with gold ribbon',
    20,
  );
  await recorder.saveStill('web-05d-checkout-filled');
  await clickWithRipple(page, recorder, 'div[role="dialog"] button[type="submit"]');
  await page.waitForSelector('div[role="dialog"] h2');
  await page.waitForFunction(() =>
    document.body.innerText.toUpperCase().includes('RESERVATION CONFIRMED'),
  );
  await smoothPause(recorder, 700);
  await zoomOut(page, recorder, 480);
  await smoothPause(recorder, 1250);
  await recorder.saveStill('web-05e-order-confirmed');

  // Click Return to Maison
  const returnBtn = await tagTargetByText(page, 'div[role="dialog"] button', 'Return to Maison', 'btn-return-maison');
  await zoomIn(page, recorder, returnBtn, IS_LONG ? 1.5 : 1.4, 420, 0.55);
  await clickWithRipple(page, recorder, returnBtn);
  await zoomOut(page, recorder, 460);
  await smoothPause(recorder, 350);

  // 7. Scroll to Atelier section
  await scrollToSection(page, recorder, 'atelier', 60, 1200);
  await smoothPause(recorder, 1500);
  await recorder.saveStill('web-06-atelier');

  // 8. Scroll to Private Salon appointment form -> fill -> submit live SQLite booking
  await scrollToSection(page, recorder, 'appointments', 60, 1200);
  await smoothPause(recorder, 650);
  await zoomIn(page, recorder, 'section#appointments form', IS_LONG ? 1.38 : 1.28, 520, 0.5);
  await typeInto(page, recorder, 'section#appointments input[placeholder="Marcus Chen"]', 'Elena Hartono', 34);
  await typeInto(page, recorder, 'section#appointments input[type="email"]', 'elena@veral.ch', 30);
  await clickWithRipple(page, recorder, 'section#appointments button[type="submit"]');
  await page.waitForSelector('section#appointments h3');
  await smoothPause(recorder, 700);
  await zoomOut(page, recorder, 500);
  await smoothPause(recorder, 1100);
  await recorder.saveStill('web-07-appointment-ok');

  // 9. Scroll to Footer
  const bottomY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  await scrollToY(page, recorder, bottomY, 1100);
  await smoothPause(recorder, 1300);
  await recorder.saveStill('web-08-footer');

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Web clip (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Web clip failed:', err);
  process.exit(1);
});
