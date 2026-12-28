import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, process.env.DEMO_OUTPUT ?? 'assets/demo.gif');
const port = Number(process.env.DEMO_PORT ?? 4173);
const baseUrl = `http://127.0.0.1:${port}`;
const videoDir = mkdtempSync(join(tmpdir(), 'paperform-video-'));
let server;

async function waitForServer(url, timeoutMs = 30_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`App did not start at ${url}`);
}

async function recordSequence(page) {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('.hero').waitFor();
  await page.waitForTimeout(450);
  await page.locator('button:has-text("使用合成样张")').first().click();
  await page.waitForTimeout(450);
  await page.locator('button:has-text("开始识别")').click();
  await page.waitForTimeout(700);
  const firstValue = page.locator('.result-table tbody tr').first().locator('input');
  await firstValue.fill('A-17');
  await firstValue.press('Tab');
  await page.waitForTimeout(300);
  await page.locator('button:has-text("导出 CSV")').click();
  await page.waitForTimeout(2_200);
}

function makeGif(videoPath) {
  execFileSync('ffmpeg', [
    '-y', '-ss', '0.6', '-i', videoPath,
    '-vf', 'fps=24,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
    '-loop', '0', output,
  ], { stdio: 'inherit' });
}

try {
  server = spawn('npm', ['run', 'dev', '--', '--port', String(port)], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', (chunk) => process.stdout.write(chunk));
  server.stderr.on('data', (chunk) => process.stderr.write(chunk));
  await waitForServer(baseUrl);

  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : { channel: 'chrome' }),
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const video = page.video();
  await recordSequence(page);
  await page.close();
  await context.close();
  const videoPath = await video.path();
  await browser.close();
  makeGif(videoPath);
  console.log(`Recorded ${output}`);
} finally {
  server?.kill('SIGTERM');
  rmSync(videoDir, { recursive: true, force: true });
}
