// Pre-launch browser audit: responsive overflow, tap targets, small text, heading
// order, keyboard focus, menu keyboard support, reduced motion and form validation.
// Usage: npm run build && npx astro preview, then PORT=4321 node scripts/audit-ux.mjs
import { chromium } from "playwright-core";

const base = `http://localhost:${process.env.PORT || 4321}`;
const pages = ["/", "/platform", "/platform/radius-aaa", "/platform/infrastructure", "/contact", "/privacy", "/terms", "/404"];
const widths = [320, 768, 1024, 1440];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });
let issues = 0;
const fail = (m) => { issues++; console.log("  ! " + m); };

// 1. Layout at each width
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: "networkidle" });
    const r = await page.evaluate((vw) => {
      const visible = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && b.width > 0 && b.height > 0; };
      const decorative = (el) => el.closest('[aria-hidden="true"], [role="img"]');
      const overflow = document.documentElement.scrollWidth - vw;
      const small = [...document.querySelectorAll("a, button, input, select, textarea, label.check")]
        .filter((el) => visible(el) && !decorative(el) && !el.closest(".prose, p, .crumbs") && !(el.tagName === "INPUT" && el.closest("label")))
        .map((el) => ({ el, b: el.getBoundingClientRect() }))
        .filter(({ b }) => b.width < 24 || b.height < 24)
        .map(({ el, b }) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
      const tiny = [...document.querySelectorAll("body *")]
        .filter((el) => el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && visible(el) && !decorative(el) && !el.closest("svg"))
        .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12)
        .map((el) => `"${el.textContent.trim().slice(0, 30)}" ${getComputedStyle(el).fontSize}`);
      return { overflow, small: [...new Set(small)], tiny: [...new Set(tiny)] };
    }, w);
    if (r.overflow > 0) fail(`${p} @${w}: horizontal overflow ${r.overflow}px`);
    r.small.forEach((s) => fail(`${p} @${w}: small tap target ${s}`));
    r.tiny.forEach((s) => fail(`${p} @${w}: text under 12px ${s}`));
  }
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

// 2. Heading order
for (const p of pages) {
  await page.goto(base + p, { waitUntil: "networkidle" });
  const levels = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => !h.closest('[aria-hidden="true"]')).map((h) => +h.tagName[1]));
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) fail(`${p}: heading jumps h${levels[i - 1]} -> h${l}`); });
}

// 3. Keyboard: every focus stop shows a visible indicator
await page.goto(base + "/", { waitUntil: "networkidle" });
const seen = [];
for (let i = 0; i < 40; i++) {
  await page.keyboard.press("Tab");
  const f = await page.evaluate(() => {
    const el = document.activeElement; if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
    return { name: `${el.tagName.toLowerCase()} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 28)}`, ring };
  });
  if (!f) continue;
  seen.push(f.name);
  if (!f.ring) fail(`focus not visible on ${f.name}`);
}
console.log(`  keyboard: ${seen.length} focus stops checked, first: ${seen.slice(0, 6).join(" | ")}`);

// 4. Mega menu keyboard support
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.focus("[data-menu-button]");
await page.keyboard.press("Enter");
if ((await page.getAttribute("[data-menu-button]", "aria-expanded")) !== "true") fail("Platform menu does not open with Enter");
await page.keyboard.press("Escape");
if ((await page.getAttribute("[data-menu-button]", "aria-expanded")) !== "false") fail("Platform menu does not close with Escape");

// 5. Reduced motion: revealed content is visible without scrolling
const rm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
await rm.goto(base + "/", { waitUntil: "networkidle" });
const hidden = await rm.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1").length);
if (hidden) fail(`reduced motion: ${hidden} reveal elements start hidden`);

// 6. Contact form validation (never submits: the no-endpoint path only opens a mail client)
await page.goto(base + "/contact", { waitUntil: "networkidle" });
if (!(await page.$("form.form"))) {
  // Contact pending: no approved inbox yet, so no form is rendered.
  const notice = await page.textContent(".pending");
  if (!notice?.includes("not open yet")) fail("contact page has neither a form nor the pending notice");
  console.log("  form: contact pending, notice shown, no form rendered");
} else {
await page.click("button[type=submit]");
const v = await page.evaluate(() => ({
  focused: document.activeElement?.id,
  invalid: [...document.querySelectorAll('[aria-invalid="true"]')].map((e) => e.id),
  errors: [...document.querySelectorAll(".err")].filter((e) => !e.hidden).length,
  status: document.querySelector(".status")?.textContent,
}));
if (v.focused !== "name" || v.invalid.length !== 3 || v.errors !== 3) fail(`empty submit: ${JSON.stringify(v)}`);
if (v.status) fail(`status message shown for invalid submit: "${v.status}"`);
await page.fill("#email", "not-an-email");
await page.click("button[type=submit]");
if (!(await page.evaluate(() => document.getElementById("email").getAttribute("aria-invalid") === "true"))) fail("invalid email accepted");
console.log(`  form: empty submit -> focus #${v.focused}, ${v.errors} inline errors, no success message`);
}

// 7. Mobile menu
const m = await browser.newPage({ viewport: { width: 375, height: 800 } });
await m.goto(base + "/", { waitUntil: "networkidle" });
await m.click("[data-mobile-toggle]");
if (await m.isHidden("[data-mobile-nav]")) fail("mobile menu does not open");
// The panel must fill the screen below the header, including when the header blur is active
// (iOS WebKit makes a backdrop-filter element the containing block for fixed children).
for (const force of [false, true]) {
  if (force) await m.addStyleTag({ content: "[data-header]{-webkit-backdrop-filter:blur(12px)!important;backdrop-filter:blur(12px)!important}" });
  const h = await m.evaluate(() => document.querySelector("[data-mobile-nav]").getBoundingClientRect().height);
  if (h < 600) fail(`mobile menu panel only ${Math.round(h)}px tall${force ? " with header blur active" : ""}`);
}
await m.keyboard.press("Escape");
if (await m.isVisible("[data-mobile-nav]")) fail("mobile menu does not close with Escape");

await browser.close();
console.log(issues ? `\n${issues} issue(s)` : "\nNo issues");
