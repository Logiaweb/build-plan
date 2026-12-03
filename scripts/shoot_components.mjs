#!/usr/bin/env node
// Screenshot the live preview of each component from any component library's docs.
//
// Usage: node shoot_components.mjs OUT_DIR --list list.txt     (one "name url" per line)
//        node shoot_components.mjs OUT_DIR name=url name=url ...
//
// For each page it finds the live preview (the demo area near the top of the page),
// trims it to the component itself with some air around it, and saves OUT_DIR/<name>.png at 2x.
// Prints "ok name" or "failed name (reason)" per line.
// Needs playwright-core (installed next to this script on first run) and a Chromium:
// it uses Playwright's cached browser or a local Chrome/Chromium.

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, "package.json"));

function loadPlaywright() {
  try { return require("playwright-core"); } catch {}
  execSync("npm install --no-save --silent --prefix . playwright-core", { cwd: here, stdio: "ignore" });
  return require("playwright-core");
}

function findBrowser() {
  const roots = [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright")];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const dirs = readdirSync(root).filter(d => d.startsWith("chromium")).sort().reverse();
    for (const d of dirs) {
      for (const rel of [
        "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-headless-shell-mac-x64/chrome-headless-shell",
        "chrome-headless-shell-linux64/chrome-headless-shell",
        "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
        "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-linux/chrome", "chrome-linux64/chrome",
      ]) {
        const p = join(root, d, rel);
        if (existsSync(p)) return p;
      }
    }
  }
  for (const p of ["/Applications/Chromium.app/Contents/MacOS/Chromium",
                   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]) {
    if (existsSync(p)) return p;
  }
  return null;
}

// Runs in the page: find the live preview and the box around the component inside it.
function locatePreview() {
  const vis = el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05;
  };
  const h1 = document.querySelector("main h1, h1");
  const minTop = h1 ? h1.getBoundingClientRect().bottom + window.scrollY : 0;
  const skip = el => el.closest("nav, aside, footer, pre, code, [role=navigation]") || el.closest("body > header");
  // Candidates: explicit preview containers first, then large boxed areas below the title
  const named = [...document.querySelectorAll('[data-preview], [role=tabpanel], [class*="preview" i], [id*="preview" i], [class*="demo" i], [class*="example" i], [class*="playground" i], [class*="showcase" i], iframe')]
    .filter(el => vis(el) && !skip(el));
  const boxed = [...document.querySelectorAll("main div, main section, div")].filter(el => {
    if (!vis(el) || skip(el)) return false;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    const top = r.top + window.scrollY;
    const framed = s.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderRadius) > 4;
    return framed && r.width > 280 && r.height > 160 && r.height < 1600 && top >= minTop - 4 && top < minTop + 1400;
  });
  const pick = (named.find(el => { const r = el.getBoundingClientRect(); return r.width > 200 && r.height > 80 && r.top + window.scrollY >= minTop - 4; })) ||
               boxed.sort((a, b) => (a.getBoundingClientRect().top - b.getBoundingClientRect().top) ||
                                    (b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height))[0];
  if (!pick) return null;
  const pr = pick.getBoundingClientRect();
  if (pick.tagName === "IFRAME") return { x: pr.left + scrollX, y: pr.top + scrollY, w: pr.width, h: pr.height };
  // Ignore the docs toolbar (Preview / Code tabs, size and copy buttons) above the demo
  const bar = pick.querySelector('[role=tablist], [class*="toolbar" i], [class*="tabs" i]');
  const barRow = bar && bar.parentElement && pick.contains(bar.parentElement) ? bar.parentElement : bar;
  const minY = barRow ? barRow.getBoundingClientRect().bottom : pr.top;
  // Union of visible leaf content inside the preview (text, images, controls, svgs)
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const el of pick.querySelectorAll("*")) {
    if (!vis(el)) continue;
    if (barRow && (barRow.contains(el))) continue;
    if (el.getBoundingClientRect().bottom <= minY + 1) continue;
    const s = getComputedStyle(el);
    const leaf = !el.children.length || /^(IMG|SVG|BUTTON|INPUT|TEXTAREA|SELECT|CANVAS|VIDEO|svg)$/.test(el.tagName) ||
                 s.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none";
    if (!leaf) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= pr.width * 0.92 && r.height >= (pr.bottom - minY) * 0.7) continue; // the panel's own background layers
    x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom);
  }
  if (!isFinite(x1)) { x1 = pr.left; y1 = minY; x2 = pr.right; y2 = pr.bottom; }
  const pad = 32;
  x1 = Math.max(pr.left, x1 - pad); y1 = Math.max(minY, y1 - pad);
  x2 = Math.min(pr.right, x2 + pad); y2 = Math.min(pr.bottom, y2 + pad);
  return { x: x1 + scrollX, y: y1 + scrollY, w: x2 - x1, h: y2 - y1 };
}

const [out, ...rest] = process.argv.slice(2);
if (!out || !rest.length) { console.error("Usage: node shoot_components.mjs OUT_DIR --list list.txt | name=url ..."); process.exit(1); }
mkdirSync(out, { recursive: true });
let pairs = [];
if (rest[0] === "--list") {
  pairs = readFileSync(rest[1], "utf8").split("\n").map(l => l.trim().split(/\s+/)).filter(p => p.length >= 2 && p[0] && !p[0].startsWith("#"));
} else {
  pairs = rest.map(a => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; });
}

const { chromium } = loadPlaywright();
const executablePath = findBrowser();
if (!executablePath) { console.error("No Chromium found. Run once: npx playwright install chromium-headless-shell"); process.exit(1); }
const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "reduce" });

const queue = [...pairs];
async function worker() {
  while (queue.length) {
    const [name, url] = queue.shift();
    const page = await context.newPage();
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => page.waitForTimeout(3000));
      await page.waitForTimeout(1500);
      let box = await page.evaluate(locatePreview);
      let note = "";
      if (!box || box.w < 20 || box.h < 20) {
        // Fallback: the main column just under the title, where docs show the demo
        box = await page.evaluate(() => {
          const h1 = document.querySelector("main h1, h1");
          const main = document.querySelector("main") || document.body;
          const m = main.getBoundingClientRect();
          const top = (h1 ? h1.getBoundingClientRect().bottom : m.top) + scrollY + 16;
          return { x: m.left + scrollX, y: top, w: Math.min(m.width, 1000), h: 640 };
        });
        note = " (fallback: first screen under the title, check it)";
      }
      await page.screenshot({ path: join(out, `${name}.png`), clip: { x: box.x, y: box.y, width: box.w, height: box.h }, fullPage: true });
      console.log(`ok ${name}${note}`);
    } catch (e) {
      console.log(`failed ${name} (${String(e.message || e).split("\n")[0]})`);
    } finally {
      await page.close();
    }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
await browser.close();
