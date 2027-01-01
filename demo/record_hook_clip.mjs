import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createFrameRecorder, VIRTUAL_CLOCK_INIT_SCRIPT } from './virtual_clock.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const OUT_DIR = process.env.OUT_DIR || '/out';
const FRAMES_DIR = path.join(OUT_DIR, '.frames-hook');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const VIEW_W = Number(process.env.VIEW_W || 1920);
const VIEW_H = Number(process.env.VIEW_H || 1080);
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);

async function main() {
  const ringDataUrl = `data:image/jpeg;base64,${(await readFile(path.join(ROOT, 'public/images/ring-solitaire.jpg'))).toString('base64')}`;
  const webHeroDataUrl = `data:image/png;base64,${(await readFile(path.join(OUT_DIR, '.web-hero.png'))).toString('base64')}`;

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
    quality: 94,
  });

  await page.goto(`file://${path.join(ROOT, 'demo/hook_stage.html')}`, { waitUntil: 'load' });
  await page.evaluate(
    ({ ringSrc, heroSrc }) => {
      document.getElementById('ring-img').src = ringSrc;
      document.getElementById('web-reveal-bg').src = heroSrc;

      const btnMid = document.getElementById('btn-mid');
      const btnHigh = document.getElementById('btn-high');
      const priceVal = document.getElementById('price-val');
      const caratLabel = document.getElementById('carat-label');
      const pricePill = document.getElementById('price-pill');
      const orbitOuter = document.getElementById('orbit-outer');
      const orbitInner = document.getElementById('orbit-inner');
      const ringFrame = document.getElementById('ring-frame');
      const ringImg = document.getElementById('ring-img');
      const sheen = document.getElementById('sheen');
      const stage = document.getElementById('hook-stage');
      const webBg = document.getElementById('web-reveal-bg');
      const cursor = document.getElementById('cursor');
      const ripple = document.getElementById('ripple');

      const highRect = btnHigh.getBoundingClientRect();
      const targetX = highRect.left + highRect.width / 2;
      const targetY = highRect.top + highRect.height / 2;
      const startX = window.innerWidth * 0.72;
      const startY = window.innerHeight * 0.88;

      const t0 = performance.now();
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      let clicked = false;

      const tick = (now) => {
        const elapsed = now - t0;
        const sec = elapsed / 1000;

        // Continuous ring spin + orbital motion from exact frame 0
        orbitOuter.style.transform = `rotate(${(sec * 68).toFixed(2)}deg)`;
        orbitInner.style.transform = `rotate(${(-sec * 42).toFixed(2)}deg)`;
        const tiltY = Math.sin(sec * 2.4) * 14;
        const tiltX = Math.cos(sec * 1.9) * 6;
        const baseScale = elapsed < 1020 ? 1.0 + sec * 0.05 : 1.08 + Math.min(0.06, (sec - 1.02) * 0.09);
        ringFrame.style.transform = `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${baseScale.toFixed(4)})`;
        ringImg.style.transform = `rotate(${(Math.sin(sec * 1.4) * 5).toFixed(2)}deg) scale(1.06)`;

        // Cursor flies toward 4.21 ct button between 0.35s and 0.95s
        if (elapsed < 350) {
          cursor.style.left = `${startX}px`;
          cursor.style.top = `${startY}px`;
        } else if (elapsed < 950) {
          const p = easeOut((elapsed - 350) / 600);
          cursor.style.left = `${(startX + (targetX - startX) * p).toFixed(1)}px`;
          cursor.style.top = `${(startY + (targetY - startY) * p).toFixed(1)}px`;
        } else {
          cursor.style.left = `${targetX}px`;
          cursor.style.top = `${targetY}px`;
        }

        // Click at 1.0s: switch carat to 4.21 ct and animate price jump $14,800 -> $33,300
        if (elapsed >= 980 && !clicked) {
          clicked = true;
          btnMid.classList.remove('active');
          btnHigh.classList.add('active');
          caratLabel.textContent = '4.21 ct';
          ripple.style.left = `${targetX}px`;
          ripple.style.top = `${targetY}px`;
        }

        if (clicked) {
          const cp = Math.min(1, (elapsed - 980) / 480);
          const price = Math.round(14800 + (33300 - 14800) * easeOut(cp));
          priceVal.textContent = `$${price.toLocaleString('en-US')}`;
          const pop = cp < 0.35 ? 1 + 0.08 * (cp / 0.35) : 1 + 0.08 * (1 - (cp - 0.35) / 0.65);
          pricePill.style.transform = `scale(${pop.toFixed(4)})`;
          pricePill.style.borderColor = cp < 0.7 ? '#ead098' : 'rgba(223, 194, 133, 0.65)';

          // Ripple expand & fade
          const rp = Math.min(1, (elapsed - 980) / 420);
          ripple.style.opacity = `${(1 - rp).toFixed(3)}`;
          ripple.style.transform = `translate(-50%, -50%) scale(${(0.6 + rp * 5.2).toFixed(2)})`;

          // Specular gold sweep across ring
          const sp = Math.min(1, (elapsed - 980) / 560);
          sheen.style.transform = `translateX(${(-60 + sp * 180).toFixed(1)}%)`;
        }

        // Pull back stage from 2.0s to 2.85s to reveal live web homepage underneath
        if (elapsed >= 1980) {
          const rp = Math.min(1, (elapsed - 1980) / 860);
          const e = easeInOut(rp);
          const stageScale = 1 - e * 0.24;
          stage.style.transform = `scale(${stageScale.toFixed(4)})`;
          stage.style.opacity = `${(1 - Math.pow(e, 1.35)).toFixed(3)}`;
          webBg.style.opacity = `${Math.min(1, e * 1.15).toFixed(3)}`;
          webBg.style.transform = `scale(${(1.14 - 0.14 * e).toFixed(4)})`;
          cursor.style.opacity = `${(1 - e).toFixed(3)}`;
        }

        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    },
    { ringSrc: ringDataUrl, heroSrc: webHeroDataUrl },
  );

  // Frame 0 still (action-first!)
  await recorder.advance(80);
  await recorder.saveStill('hook-00-frame0');
  // Click & price jump still
  await recorder.advance(1200);
  await recorder.saveStill('hook-01-carat-click');
  // Mid pull-back reveal still
  await recorder.advance(1050);
  await recorder.saveStill('hook-02-pullback');
  // Finish reveal cleanly on exact homepage
  await recorder.advance(600);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Hook (${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Hook clip failed:', err);
  process.exit(1);
});
