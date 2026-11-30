/**
 * Barrierefreiheits-Audit (BFSG / WCAG 2.1 AA) — fester Release-Check.
 *
 * Voraussetzung: laufender Server (npm run dev oder npm run start).
 *   node scripts/a11y-audit.mjs [baseUrl]   (Default: http://localhost:3000)
 *
 * Prüft alle Seiten mit axe-core (WCAG 2.1 A/AA), führt Tastatur-Checks
 * (Skip-Link, Mobilmenü, Formular-Fehlermeldungen) aus und verifiziert,
 * dass alle interaktiven Elemente einen zugänglichen Namen haben.
 * Exit-Code 1 bei jedem Befund → geeignet für CI.
 */
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const BASE = process.argv[2] ?? "http://localhost:3000";
const PAGES = ["/", "/vasektomie", "/online-rezeption", "/online-rezeption?anliegen=rezept", "/bewerbung", "/barrierefreiheit", "/impressum", "/datenschutz"];

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`✗ ${msg}`);
};
const ok = (msg) => console.log(`✓ ${msg}`);

const browser = await chromium.launch({ channel: "chrome", headless: true });

// ---- 1) axe-core auf allen Seiten
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
for (const path of PAGES) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  // Scroll-Reveals triggern, damit keine opacity-0-Inhalte geprüft werden
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
  await page.evaluate(axeSource);
  const { violations } = await page.evaluate(() =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    })
  );
  if (violations.length === 0) {
    ok(`axe ${path}: 0 Violations`);
  } else {
    for (const v of violations) {
      fail(`axe ${path}: [${v.impact}] ${v.id} — ${v.help}`);
      for (const node of v.nodes.slice(0, 3)) {
        console.error(`    → ${node.target.join(" ")}`);
      }
    }
  }
}

// ---- 2) Tastatur-Checks (Startseite)
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.keyboard.press("Tab");
const skipText = await page.evaluate(() => document.activeElement?.textContent?.trim());
skipText === "Zum Inhalt springen"
  ? ok("Skip-Link ist erstes Fokusziel")
  : fail(`Skip-Link nicht erstes Fokusziel (war: ${skipText})`);
await page.keyboard.press("Enter");
await page.waitForTimeout(400);
(await page.evaluate(() => location.hash)) === "#main"
  ? ok("Skip-Link springt zu #main")
  : fail("Skip-Link springt nicht zu #main");

const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(BASE + "/", { waitUntil: "networkidle" });
const closed = await mob.evaluate(() => ({
  inert: document.getElementById("mobile-menu")?.inert,
  expanded: document
    .querySelector('button[aria-controls="mobile-menu"]')
    ?.getAttribute("aria-expanded"),
}));
closed.inert === true && closed.expanded === "false"
  ? ok("Mobilmenü zu: inert + aria-expanded=false")
  : fail(`Mobilmenü-Zustand falsch: ${JSON.stringify(closed)}`);
await mob.close();

// ---- 2b) Laufschrift Vasektomie (WCAG 2.2.2 Pausieren, Beenden, Ausblenden)
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const ticker = await page.evaluate(() => {
  const link = document.querySelector('[data-ticker] a[href="/vasektomie"]');
  const btn = document.querySelector("[data-ticker] button");
  const track = document.querySelector(".ticker-track");
  return {
    linkName: link?.textContent?.trim().slice(0, 40) ?? null,
    pressed: btn?.getAttribute("aria-pressed"),
    btnName: btn?.getAttribute("aria-label"),
    running: track ? getComputedStyle(track).animationPlayState : null,
  };
});
ticker.linkName?.startsWith("Vasektomie-Zentrum Oberberg")
  ? ok("Laufschrift verlinkt /vasektomie mit sprechendem Namen")
  : fail(`Laufschrift-Link fehlt oder unbenannt: ${JSON.stringify(ticker)}`);
ticker.pressed === "false" && ticker.btnName && ticker.running === "running"
  ? ok("Laufschrift läuft, Pause-Knopf vorhanden (aria-pressed=false)")
  : fail(`Laufschrift-Startzustand falsch: ${JSON.stringify(ticker)}`);
await page.click("[data-ticker] button");
const pausedState = await page.evaluate(() => ({
  pressed: document.querySelector("[data-ticker] button")?.getAttribute("aria-pressed"),
  state: getComputedStyle(document.querySelector(".ticker-track")).animationPlayState,
}));
pausedState.pressed === "true" && pausedState.state === "paused"
  ? ok("Pause-Knopf hält die Laufschrift an")
  : fail(`Pause-Knopf wirkt nicht: ${JSON.stringify(pausedState)}`);
await page.evaluate(() => window.scrollTo(0, 600));
await page.waitForTimeout(800);
(await page.evaluate(() => document.querySelector("[data-ticker]")?.closest("[inert]") !== null))
  ? ok("Laufschrift nach dem Scrollen eingeklappt und inert")
  : fail("Laufschrift nach dem Scrollen noch fokussierbar");
const still = await browser.newPage({ reducedMotion: "reduce" });
await still.goto(BASE + "/", { waitUntil: "networkidle" });
(await still.evaluate(() => getComputedStyle(document.querySelector(".ticker-track")).animationName)) === "none"
  ? ok("Laufschrift steht bei „Bewegung reduzieren“ still")
  : fail("Laufschrift bewegt sich trotz „Bewegung reduzieren“");
await still.close();

// ---- 2c) Online-Rezeption: Fokus beim Schrittwechsel und Bedienung per Tastatur
await page.goto(BASE + "/online-rezeption?anliegen=rezept", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /ich war schon bei Ihnen/ }).click();
await page.waitForTimeout(300); // Fokus setzt ein useEffect nach dem Rendern
(await page.evaluate(() => document.activeElement?.tagName)) === "H2"
  ? ok("Online-Rezeption: Fokus springt auf die Überschrift des neuen Schritts")
  : fail("Online-Rezeption: Fokus bleibt nach dem Schrittwechsel nicht auf der Überschrift");
await page.goto(BASE + "/online-rezeption?anliegen=rezept", { waitUntil: "networkidle" });
let erreicht = false;
for (let i = 0; i < 40 && !erreicht; i++) {
  await page.keyboard.press("Tab");
  erreicht = await page.evaluate(() => (document.activeElement?.textContent ?? "").includes("ich war schon bei Ihnen"));
}
if (erreicht) await page.keyboard.press("Enter");
await page.waitForTimeout(300);
(await page.evaluate(() => document.activeElement?.textContent ?? "")).includes("bereits von uns verordnet")
  ? ok("Online-Rezeption: Auswahl per Tab und Enter")
  : fail("Online-Rezeption: Auswahl per Tastatur nicht möglich");

// ---- 2d) Online-Rezeption: Fokus bleibt bei Foto- und Medikamenten-Aktionen erhalten (WCAG 2.4.3)
{
  const JPEG_1PX = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==",
    "base64"
  );
  const fokus = () => page.evaluate(() => ({ id: document.activeElement?.id ?? "", text: document.activeElement?.textContent?.trim() ?? "", tag: document.activeElement?.tagName }));
  await page.goto(BASE + "/online-rezeption?anliegen=rezept", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /ich war schon bei Ihnen/ }).click();
  await page.getByRole("button", { name: /wurde mir hier verordnet/ }).click();
  await page.getByRole("button", { name: /in diesem Quartal bei Ihnen eingelesen/ }).click();
  await page.locator("#medikamente-0-foto").setInputFiles({ name: "packung.jpg", mimeType: "image/jpeg", buffer: JPEG_1PX });
  await page.getByAltText("Foto zu Medikament 1").waitFor({ timeout: 10000 });
  await page.waitForTimeout(200);
  let f = await fokus();
  f.id === "medikamente-0-foto-entfernen" ? ok("Foto hinzugefügt: Fokus auf „Foto entfernen“") : fail(`Foto hinzugefügt: Fokus verloren (${f.tag} ${f.id})`);
  (await page.locator('[role="status"]').filter({ hasText: "Foto hinzugefügt" }).count()) > 0
    ? ok("Foto-Status wird angesagt (role=status)")
    : fail("Foto-Status nicht als role=status angesagt");
  await page.locator("#medikamente-0-foto-entfernen").click();
  await page.waitForTimeout(200);
  f = await fokus();
  f.id === "medikamente-0-foto" ? ok("Foto entfernt: Fokus auf Foto-Auswahl") : fail(`Foto entfernt: Fokus verloren (${f.tag} ${f.id})`);
  await page.getByRole("button", { name: /weiteres Medikament/ }).click();
  await page.waitForTimeout(200);
  f = await fokus();
  f.id === "medikamente-1-name" ? ok("Medikament hinzugefügt: Fokus auf neues Namensfeld") : fail(`Medikament hinzugefügt: Fokus verloren (${f.tag} ${f.id})`);
  await page.getByRole("button", { name: /weiteres Medikament/ }).click();
  await page.waitForTimeout(200);
  f = await fokus();
  f.id === "medikamente-2-name" ? ok("drittes Medikament: Fokus auf neues Namensfeld") : fail(`drittes Medikament: Fokus verloren (${f.tag} ${f.id})`);
  await page.getByRole("button", { name: /Entfernen \(Medikament 2\)/ }).click();
  await page.waitForTimeout(200);
  f = await fokus();
  f.id === "medikamente-1-name" ? ok("Medikament entfernt: Fokus auf nächstes Namensfeld") : fail(`Medikament entfernt: Fokus verloren (${f.tag} ${f.id})`);
}

// ---- 2e) Navigation bleibt bei 1024 px einzeilig (iPad quer, kleine Laptops)
{
  const schmal = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await schmal.goto(BASE + "/", { waitUntil: "networkidle" });
  const nav = await schmal.evaluate(() => {
    const links = [...document.querySelectorAll("nav a[data-nav]")];
    const logo = document.querySelector('nav a[aria-label="Zum Seitenanfang"]')?.getBoundingClientRect();
    const knopf = [...document.querySelectorAll("nav a")].find((a) => a.textContent?.includes("Termin anfragen"))?.getBoundingClientRect();
    return {
      maxLinkHoehe: Math.max(...links.map((a) => a.getBoundingClientRect().height)),
      knopfHoehe: knopf?.height ?? 0,
      abstandLogo: links.length && logo ? links[0].getBoundingClientRect().left - logo.right : -1,
    };
  });
  nav.maxLinkHoehe <= 40 && nav.knopfHoehe <= 48 && nav.abstandLogo >= 16
    ? ok(`Navigation einzeilig bei 1024 px (Abstand Logo ${Math.round(nav.abstandLogo)} px)`)
    : fail(`Navigation bricht bei 1024 px um: ${JSON.stringify(nav)}`);
  await schmal.close();
}

// ---- 3) Zugängliche Namen aller interaktiven Elemente (Screenreader-Proxy)
for (const path of PAGES) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const unnamed = await page.evaluate(() => {
    const interactive = document.querySelectorAll(
      'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"]'
    );
    const out = [];
    for (const el of interactive) {
      if (el.closest("[inert]") || el.getAttribute("aria-hidden") === "true") continue;
      const name =
        el.getAttribute("aria-label") ||
        el.labels?.[0]?.textContent?.trim() ||
        el.textContent?.trim() ||
        el.getAttribute("title") ||
        (el.getAttribute("aria-labelledby") &&
          document.getElementById(el.getAttribute("aria-labelledby"))?.textContent?.trim());
      if (!name) out.push(el.outerHTML.slice(0, 100));
    }
    return out;
  });
  if (unnamed.length === 0) {
    ok(`Zugängliche Namen ${path}: alle interaktiven Elemente benannt`);
  } else {
    for (const html of unnamed) fail(`Element ohne zugänglichen Namen auf ${path}: ${html}`);
  }
}

await browser.close();
console.log(failures === 0 ? "\nAUDIT BESTANDEN" : `\nAUDIT FEHLGESCHLAGEN: ${failures} Befund(e)`);
process.exit(failures === 0 ? 0 : 1);
