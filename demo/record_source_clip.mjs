import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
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

const ROOT = process.cwd();
const STAGE_URL = `file://${path.join(ROOT, 'demo', 'source_stage.html')}`;
const OUT_DIR = process.env.OUT_DIR || '/out';
const FRAMES_DIR = path.join(OUT_DIR, '.frames-source');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const PROFILE = process.env.PROFILE || 'landscape';
const IS_LONG = PROFILE === 'landscape';
const VIEW_W = Number(process.env.VIEW_W || (IS_LONG ? 1920 : 1080));
const VIEW_H = Number(process.env.VIEW_H || (IS_LONG ? 1080 : 1440));
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);

const SPECS = [
  { path: 'src/core/carat.ts', startLine: 10, endLine: 44, viewStartLine: 10, viewEndLine: 44 },
  { path: 'server/routes-cart.mjs', startLine: 9, endLine: 32, viewStartLine: 9, viewEndLine: 32 },
  { path: 'server/routes-orders.mjs', startLine: 98, endLine: 124, viewStartLine: 98, viewEndLine: 124 },
];

async function main() {
  const excerpts = [];
  for (const spec of SPECS) {
    const rawLines = (await readFile(path.join(ROOT, spec.path), 'utf8')).replace(/\r\n/g, '\n').split('\n');
    const viewEnd = Math.min(rawLines.length, spec.viewEndLine ?? rawLines.length);
    const viewStart = Math.max(1, spec.viewStartLine ?? 1);
    const viewLines = rawLines.slice(viewStart - 1, viewEnd);
    excerpts.push({ ...spec, viewStartLine: viewStart, totalLines: rawLines.length, viewLines });
  }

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

  await page.goto(STAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ items, isLong }) => {
      window.__lensCam.init();
      window.__lensCam.setRestPose({ rigScale: 1, rx: 0, ry: 0, rz: 0, rigX: 0, rigY: 0, screenScale: 1, tx: 0, ty: 0 }, true);
      window.__sourceStage.loadExcerpts(items);
      window.__sourceStage.openExcerpt(items[0], 0);
      window.__lensCam.snapToElement(
        `[data-source-file="${items[0].path}"]`,
        isLong ? 4.4 : 3.5,
        0.4,
        isLong ? 'left' : 'center',
      );
    },
    { items: excerpts, isLong: IS_LONG },
  );
  await waitFrames(page, 4);

  await smoothPause(recorder, IS_LONG ? 350 : 260);

  for (let i = 0; i < excerpts.length; i += 1) {
    const item = excerpts[i];

    if (i > 0) {
      await zoomIn(
        page,
        recorder,
        `[data-source-file="${item.path}"]`,
        IS_LONG ? 4.0 : 3.2,
        IS_LONG ? 460 : 340,
        IS_LONG ? 0.42 : 0.28,
        IS_LONG ? 'left' : 'center',
      );
      await clickWithRipple(page, recorder, `[data-source-file="${item.path}"]`, IS_LONG ? 'left' : 'center', true);
      await page.evaluate(({ ex, idx }) => window.__sourceStage.openExcerpt(ex, idx), { ex: item, idx: i });
      await smoothPause(recorder, 220);
    }

    const followScale = IS_LONG ? 1.95 : 1.72;
    const typingMs = IS_LONG ? 4600 : 3600;
    await page.evaluate(({ dur, fs }) => window.__sourceStage.startTyping(dur, fs), {
      dur: typingMs,
      fs: followScale,
    });
    await smoothPause(recorder, typingMs * 0.55);
    await recorder.saveStill(`src-0${i + 1}-${path.basename(item.path).replace(/[^a-z0-9]/gi, '-')}`);
    await smoothPause(recorder, typingMs * 0.45);
  }

  await zoomOut(page, recorder, IS_LONG ? 520 : 400);
  await smoothPause(recorder, IS_LONG ? 520 : 380);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Source clip (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => {
  console.error('[x] Source clip failed:', err);
  process.exit(1);
});
