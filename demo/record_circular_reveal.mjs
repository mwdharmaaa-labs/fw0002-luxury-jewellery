import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createFrameRecorder, VIRTUAL_CLOCK_INIT_SCRIPT } from './virtual_clock.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const OUT_DIR = process.env.OUT_DIR || '/out';
const FRAMES_DIR = path.join(OUT_DIR, '.frames-reveal');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const VIEW_W = Number(process.env.VIEW_W || 1920);
const VIEW_H = Number(process.env.VIEW_H || 1080);
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);
const DURATION_MS = Number(process.env.REVEAL_MS || 680);

// Center of the Veral brand mark / emblem origin for the circular wipe
const ORIGIN_X = Number(process.env.ORIGIN_X || (VIEW_W > VIEW_H ? Math.round(VIEW_W * 0.14) : Math.round(VIEW_W * 0.16)));
const ORIGIN_Y = Number(process.env.ORIGIN_Y || (VIEW_W > VIEW_H ? Math.round(VIEW_H * 0.72) : Math.round(VIEW_H * 0.52)));

async function toDataUrl(filePath) {
  const buf = await fs.readFile(filePath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

async function main() {
  const fromUrl = await toDataUrl(path.join(OUT_DIR, '.g-end.png'));
  const toUrl = await toDataUrl(path.join(OUT_DIR, '.g-start.png'));
  const maxRadius = Math.hypot(
    Math.max(ORIGIN_X, VIEW_W - ORIGIN_X),
    Math.max(ORIGIN_Y, VIEW_H - ORIGIN_Y),
  );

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
    quality: 96,
  });

  await page.setContent(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          html, body { width: ${VIEW_W}px; height: ${VIEW_H}px; overflow: hidden; background: #0a0a0a; }
          img { position: fixed; inset: 0; width: ${VIEW_W}px; height: ${VIEW_H}px; display: block; object-fit: cover; }
          #to-layer { clip-path: circle(0px at ${ORIGIN_X}px ${ORIGIN_Y}px); }
          #gold-ring {
            position: fixed;
            left: ${ORIGIN_X}px;
            top: ${ORIGIN_Y}px;
            width: 0px;
            height: 0px;
            border-radius: 9999px;
            border: 3px solid #dfc285;
            transform: translate(-50%, -50%);
            pointer-events: none;
            box-shadow: 0 0 28px rgba(198, 161, 91, 0.55);
          }
        </style>
      </head>
      <body>
        <img id="from-layer" src="${fromUrl}" alt="" />
        <img id="to-layer" src="${toUrl}" alt="" />
        <div id="gold-ring"></div>
      </body>
    </html>
  `, { waitUntil: 'load' });
  await page.evaluate(VIRTUAL_CLOCK_INIT_SCRIPT);

  await page.evaluate(
    ({ ox, oy, maxR, dur }) => {
      const layer = document.getElementById('to-layer');
      const ring = document.getElementById('gold-ring');
      const start = performance.now();
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const r = maxR * easeOutCubic(p);
        layer.style.clipPath = `circle(${r.toFixed(2)}px at ${ox}px ${oy}px)`;
        ring.style.width = `${(r * 2).toFixed(1)}px`;
        ring.style.height = `${(r * 2).toFixed(1)}px`;
        ring.style.opacity = `${Math.max(0, 1 - p * 0.9).toFixed(2)}`;
        if (p < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    },
    { ox: ORIGIN_X, oy: ORIGIN_Y, maxR: maxRadius, dur: DURATION_MS },
  );

  await recorder.advance(Math.round(DURATION_MS * 0.34));
  await recorder.saveStill('circular-reveal-mid');
  await recorder.advance(Math.round(DURATION_MS * 0.66) + 40);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Circular reveal (${VIEW_W}x${VIEW_H} from ${ORIGIN_X},${ORIGIN_Y}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Circular reveal failed:', err);
  process.exit(1);
});
