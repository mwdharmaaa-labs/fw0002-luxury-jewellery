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

const MONTAGE_FILES = [
  { file: 'ring-solitaire.jpg', label: '2.45 ct', price: '$14,800' },
  { file: 'necklace-pendant.jpg', label: '1.80 ct', price: '$9,850' },
  { file: 'bracelet-cuff.jpg', label: '2.10 ct', price: '$12,400' },
  { file: 'earrings-drop.jpg', label: '3.20 ct', price: '$13,600' },
  { file: 'necklace-collar.jpg', label: '6.40 ct', price: '$28,500' },
  { file: 'ring-signet.jpg', label: '1.15 ct', price: '$6,900' },
  { file: 'bracelet-tennis.jpg', label: '4.95 ct', price: '$17,900' },
  { file: 'ring-solitaire.jpg', label: '2.45 ct', price: '$14,800' },
];

async function main() {
  const slides = [];
  for (const item of MONTAGE_FILES) {
    const raw = await readFile(path.join(ROOT, 'public/images', item.file));
    slides.push({
      src: `data:image/jpeg;base64,${raw.toString('base64')}`,
      label: item.label,
      price: item.price,
    });
  }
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
    ({ montage, heroSrc }) => {
      const ringImg = document.getElementById('ring-img');
      ringImg.src = montage[0].src;
      document.getElementById('web-reveal-bg').src = heroSrc;

      const btnMid = document.getElementById('btn-mid');
      const btnHigh = document.getElementById('btn-high');
      const priceVal = document.getElementById('price-val');
      const caratLabel = document.getElementById('carat-label');
      const pricePill = document.getElementById('price-pill');
      const orbitOuter = document.getElementById('orbit-outer');
      const orbitInner = document.getElementById('orbit-inner');
      const ringFrame = document.getElementById('ring-frame');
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

      // Rapid 0.13s showcase flash across 7 jewellery pieces before locking back on the solitaire ring
      const SWAP_MS = 135;
      let lastSlideIdx = 0;
      let clicked = false;

      const tick = (now) => {
        const elapsed = now - t0;
        const sec = elapsed / 1000;

        const slideIdx = Math.min(montage.length - 1, Math.floor(elapsed / SWAP_MS));
        if (slideIdx !== lastSlideIdx && !clicked) {
          lastSlideIdx = slideIdx;
          const active = montage[slideIdx];
          ringImg.src = active.src;
          caratLabel.textContent = active.label;
          priceVal.textContent = active.price;
          // Crisp gold flash sweep on each swap
          sheen.style.transform = `translateX(${slideIdx % 2 === 0 ? '-10%' : '20%'})`;
        }

        // Continuous orbital motion from frame 0
        orbitOuter.style.transform = `rotate(${(sec * 78).toFixed(2)}deg)`;
        orbitInner.style.transform = `rotate(${(-sec * 48).toFixed(2)}deg)`;
        const tiltY = Math.sin(sec * 2.6) * 14;
        const tiltX = Math.cos(sec * 2.1) * 6;
        const swapPop = !clicked && elapsed < montage.length * SWAP_MS ? 1.04 : 1.0;
        const baseScale = elapsed < 1300 ? swapPop + sec * 0.03 : 1.09 + Math.min(0.06, (sec - 1.3) * 0.09);
        ringFrame.style.transform = `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${baseScale.toFixed(4)})`;
        ringImg.style.transform = `rotate(${(Math.sin(sec * 1.6) * 4).toFixed(2)}deg) scale(1.06)`;

        // Cursor flies toward 4.21 ct after the rapid montage completes (~1.05s -> 1.35s)
        if (elapsed < 720) {
          cursor.style.left = `${startX}px`;
          cursor.style.top = `${startY}px`;
        } else if (elapsed < 1280) {
          const p = easeOut((elapsed - 720) / 560);
          cursor.style.left = `${(startX + (targetX - startX) * p).toFixed(1)}px`;
          cursor.style.top = `${(startY + (targetY - startY) * p).toFixed(1)}px`;
        } else {
          cursor.style.left = `${targetX}px`;
          cursor.style.top = `${targetY}px`;
        }

        // Click 4.21 ct at 1.32s -> price jumps $14,800 -> $33,300
        if (elapsed >= 1320 && !clicked) {
          clicked = true;
          ringImg.src = montage[0].src;
          btnMid.classList.remove('active');
          btnHigh.classList.add('active');
          caratLabel.textContent = '4.21 ct';
          ripple.style.left = `${targetX}px`;
          ripple.style.top = `${targetY}px`;
        }

        if (clicked) {
          const cp = Math.min(1, (elapsed - 1320) / 420);
          const price = Math.round(14800 + (33300 - 14800) * easeOut(cp));
          priceVal.textContent = `$${price.toLocaleString('en-US')}`;
          const pop = cp < 0.35 ? 1 + 0.08 * (cp / 0.35) : 1 + 0.08 * (1 - (cp - 0.35) / 0.65);
          pricePill.style.transform = `scale(${pop.toFixed(4)})`;
          pricePill.style.borderColor = cp < 0.7 ? '#ead098' : 'rgba(223, 194, 133, 0.65)';

          const rp = Math.min(1, (elapsed - 1320) / 380);
          ripple.style.opacity = `${(1 - rp).toFixed(3)}`;
          ripple.style.transform = `translate(-50%, -50%) scale(${(0.6 + rp * 5.2).toFixed(2)})`;

          const sp = Math.min(1, (elapsed - 1320) / 500);
          sheen.style.transform = `translateX(${(-60 + sp * 180).toFixed(1)}%)`;
        }

        // Fast pull-back (2.0s -> 2.52s) AND start moving homepage downward right away!
        if (elapsed >= 2000) {
          const rp = Math.min(1, (elapsed - 2000) / 520);
          const e = easeInOut(rp);
          const stageScale = 1 - e * 0.24;
          stage.style.transform = `scale(${stageScale.toFixed(4)})`;
          stage.style.opacity = `${(1 - Math.pow(e, 1.35)).toFixed(3)}`;
          webBg.style.opacity = `${Math.min(1, e * 1.35).toFixed(3)}`;
          const scrollShift = Math.max(0, (elapsed - 2160) * 0.38);
          webBg.style.transform = `scale(${(1.10 - 0.10 * e).toFixed(4)}) translateY(${(-scrollShift).toFixed(1)}px)`;
          cursor.style.opacity = `${(1 - e).toFixed(3)}`;
        }

        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    },
    { montage: slides, heroSrc: webHeroDataUrl },
  );

  await recorder.advance(60);
  await recorder.saveStill('hook-00-frame0');
  await recorder.advance(280);
  await recorder.saveStill('hook-00b-montage-swap');
  await recorder.advance(1250);
  await recorder.saveStill('hook-01-carat-click');
  await recorder.advance(930);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Hook (${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Hook clip failed:', err);
  process.exit(1);
});
