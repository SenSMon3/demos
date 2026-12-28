// Exercise the files under docs/ in Chrome. No model, server or network access.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");

const root = path.resolve(__dirname, "../docs");
const site = "https://sensmon3.github.io";
const home = site + "/demos/";
const code = "https://github.com/SenSMon3/";
const projects = [
  "signal-yard", "model-ferry", "triage-desk", "tool-receipts",
  "source-window", "redis-inference-queue", "batch-lane"
];
const assets = new Map();
for (const name of fs.readdirSync(root, { recursive: true })) {
  if (!/\.(?:css|html|m?js|json|png|svg|mp4)$/.test(name)) continue;
  const key = name.split(path.sep).join("/").replace(/index\.html$/, "");
  assets.set(home + key, path.join(root, name));
}

let browser;

before(async () => {
  const options = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" };
  browser = await chromium.launch({ ...options, headless: true });
});

after(async () => browser?.close());

async function open(t, width, motion = "reduce", javaScriptEnabled = true) {
  const page = await browser.newPage({
    viewport: { width, height: width < 600 ? 780 : 860 },
    offline: true,
    javaScriptEnabled,
    reducedMotion: motion,
    serviceWorkers: "block"
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    url.search = url.hash = "";
    const file = assets.get(url.href);
    if (!file) {
      errors.push("Unexpected request: " + url.href);
      return route.abort();
    }
    // Simulate the byte ranges used by GitHub Pages. Chromium can't seek in
    // an intercepted video when every range gets a complete 200 response.
    if (file.endsWith(".mp4")) {
      const data = fs.readFileSync(file);
      const request = route.request().headers().range;
      const range = /^bytes=(\d+)-(\d*)$/.exec(request || "");
      const start = range ? Number(range[1]) : 0;
      const end = range?.[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
      if (start > end) {
        return route.fulfill({ status: 416, headers: { "Content-Range": "bytes */" + data.length } });
      }
      const headers = { "Accept-Ranges": "bytes", "Content-Type": "video/mp4" };
      if (range) headers["Content-Range"] = "bytes " + start + "-" + end + "/" + data.length;
      return route.fulfill({ status: range ? 206 : 200, headers, body: data.subarray(start, end + 1) });
    }
    return route.fulfill({ path: file });
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

async function checkWidth(page) {
  const { width, scroll } = await page.evaluate(() => ({
    width: innerWidth, scroll: document.documentElement.scrollWidth
  }));
  assert.ok(scroll <= width, page.url() + " is " + scroll + "px wide at " + width + "px");
}

async function link(page, selector, target, values = {}) {
  const href = await page.locator(selector).evaluate(a => a.href);
  const url = new URL(href);
  assert.equal(url.origin + url.pathname, target, selector);
  for (const [key, value] of Object.entries(values)) {
    assert.equal(url.searchParams.get(key), String(value), key + " on " + href);
  }
}

async function checkLanguage(page, lang) {
  const selected = lang === "zh" ? "zh-CN" : "en";
  assert.equal(await page.locator("html").getAttribute("lang"), selected);
  assert.equal(await page.locator(".languages [aria-pressed=true]").getAttribute("lang"), selected);
  await link(page, "#skill-test", site + "/signal-yard/shift/", { lang, view: "skills" });
  await link(page, "#returns", site + "/signal-yard/dispatch/", { lang });
  await link(page, "#refund", home + "refund/", { lang });
  await link(page, "[data-path=expiry]", site + "/signal-yard/", { lang, run: "deadline", hours: 6 });
  await link(page, "#aftercare", site + "/triage-desk/returns/", { lang });
  await link(page, "#shop-preview", site + "/triage-desk/returns/", { lang, view: "shop" });
  await link(page, "[data-path=overdue]", site + "/triage-desk/", { lang, followup: "late" });

  const cards = await page.locator(".grid article").evaluateAll(nodes => nodes.map(card => ({
    demo: card.querySelector(".demo").href,
    repo: card.querySelector(".source").href
  })));
  assert.equal(cards.length, projects.length);
  for (const [i, card] of cards.entries()) {
    const url = new URL(card.demo);
    assert.equal(url.origin + url.pathname, site + "/" + projects[i] + "/");
    assert.equal(url.searchParams.get("lang") ?? "en", lang);
    assert.equal(card.repo, code + projects[i] + (lang === "zh" ? "/blob/main/README.zh-CN.md" : ""));
  }
}

async function checkStep(page, step) {
  const calls = step === "done" ? "429 → 200" : "429";
  const countdown = /^429\b.*\d+s\b/;
  const stopped = /^429\b.*\bSTOP\b/;
  const [tickets, display] = {
    waiting: [["A17"], countdown],
    second: [["B04"], countdown],
    done: [["B04", "A17"], /^200\b/],
    stop: [["A17"], stopped],
    local: [["B04"], stopped]
  }[step];
  assert.equal(await page.locator("#shift-calls").innerText(), calls);
  assert.equal(await page.locator("#signal-yard").getAttribute("data-step"), step);
  const summary = await page.locator("#shift-summary").innerText();
  assert.deepEqual(summary.match(/A17|B04/g), tickets, summary);
  assert.match(await page.locator("#scene #display").textContent(), display);
}

async function checkWindow(page, lang, seconds, step = seconds === 12 ? "done" : "local") {
  const feature = page.locator("#signal-yard");
  assert.equal(await feature.getAttribute("data-budget"), String(seconds));
  assert.equal(await feature.getAttribute("data-state"), seconds === 12 ? "done" : "failed");
  const selected = feature.locator("button[data-budget][aria-pressed=true]");
  assert.equal(await selected.getAttribute("data-budget"), String(seconds));
  await checkStep(page, step);
  await link(page, "#night-shift", site + "/signal-yard/shift/", { lang, budget: seconds });
}

for (const [lang, width] of [["en", 1280], ["zh", 360]]) {
  test(lang + " / the first project changes its outcome at the eight-second boundary", async t => {
    const page = await open(t, width);
    await page.goto(home + (lang === "zh" ? "?lang=zh" : ""));
    assert.equal(await page.locator(".grid > :first-child").getAttribute("id"), "signal-yard");
    await link(page, "#signal-yard a[href*='/releases/']", code + "signal-yard/releases/tag/v0.2.0");
    for (const selector of ["#night-shift", "#skill-test", "#shift-controls", "#scene #trainA", "#scene #trainB"]) {
      assert.ok(await page.locator(selector).isVisible(), selector);
    }
    await checkWidth(page);
    await checkLanguage(page, lang);
    await checkWindow(page, lang, 12);
    const completed = await page.locator("#scene #trainA").getAttribute("transform");
    await page.locator("button[data-budget='8']").click();
    await checkWindow(page, lang, 8);
    const stopped = await page.locator("#scene #trainA").getAttribute("transform");
    assert.notEqual(stopped, completed);
    const other = lang === "en" ? "zh" : "en";
    await page.locator(".languages [aria-pressed=false]").click();
    await checkLanguage(page, other);
    await checkWindow(page, other, 8);
    assert.equal(await page.locator("#scene #trainA").getAttribute("transform"), stopped);
    await checkWidth(page);
    await page.reload();
    await checkWindow(page, other, 8);
    await page.locator("button[data-budget='12']").click();
    await checkWindow(page, other, 12);
    assert.equal(await page.locator("#scene #trainA").getAttribute("transform"), completed);
  });

  test(lang + " / all seven quick tour chapters retain working links and language", async t => {
    const page = await open(t, width);
    await page.goto(home + "?watch=signal-yard&lang=" + lang + "&budget=8");
    await page.locator("#reel[open]").waitFor();
    assert.equal(await page.locator("#play").getAttribute("data-state"), "paused");
    assert.equal(await page.locator("#position").getAttribute("max"), "49");
    const chapters = page.locator("#chapters button");
    assert.equal(await chapters.count(), 7);
    for (const [i, slug] of projects.entries()) {
      await chapters.nth(i).click();
      assert.equal(await chapters.nth(i).getAttribute("aria-current"), "true");
      assert.equal(new URL(page.url()).searchParams.get("watch"), slug);
      const target = new URL(await page.locator("#try").evaluate(a => a.href));
      assert.equal(target.origin + target.pathname, site + "/" + slug + "/");
      assert.equal(target.searchParams.get("play"), "1");
      assert.equal(target.searchParams.get("lang") ?? "en", lang);
      assert.ok((await page.locator("#subtitle").innerText()).trim());
      await checkWidth(page);
    }
    await page.locator("#reel-lang").click();
    const other = lang === "en" ? "zh" : "en";
    assert.equal(new URL(page.url()).searchParams.get("watch"), "batch-lane");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !new URL(location.href).searchParams.has("watch"));
    assert.ok(await page.locator("#launch").evaluate(el => document.activeElement === el));
    await checkLanguage(page, other);
    await checkWindow(page, other, 8);
    await checkWidth(page);
  });
}

async function clockPage(t) {
  const page = await open(t, 1140, "no-preference");
  const zero = new Date("2024-01-01T12:00:00Z");
  await page.clock.install({ time: zero });
  await page.clock.pauseAt(new Date(+zero + 60000));
  return page;
}

test("the response board waits for the retry, even when the other job has finished", async t => {
  const page = await clockPage(t);
  await page.goto(home);
  await checkWindow(page, "en", 12, "waiting");
  // Sample away from animation frame boundaries. B04 finishes at 1 s, A17 at 8 s.
  await page.clock.runFor(600);
  await checkStep(page, "waiting");
  await page.clock.runFor(700);
  await checkStep(page, "second");
  await page.clock.runFor(6600);
  await checkStep(page, "second");
  await page.clock.runFor(300);
  await checkStep(page, "done");

  await page.locator("button[data-budget='8']").click();
  await checkWindow(page, "en", 8, "stop");
  await page.clock.runFor(600);
  await checkStep(page, "stop");
  await page.clock.runFor(700);
  await checkStep(page, "local");
  await page.clock.runFor(7000);
  await checkStep(page, "local");
});

test("the replay clock respects pause, language switches and reduced motion", async t => {
  const page = await clockPage(t);
  await page.goto(home + "?budget=bad");
  const state = () => page.locator("#signal-yard").evaluate(yard => ({
    phase: Number(yard.dataset.phase),
    a: yard.querySelector("#trainA").getAttribute("transform"),
    b: yard.querySelector("#trainB").getAttribute("transform")
  }));
  await checkWindow(page, "en", 12, "waiting");
  const start = await state();
  await page.clock.runFor(650);
  const first = await state();
  assert.ok(first.phase > start.phase);
  assert.notEqual(first.b, start.b);
  await page.locator("#motion").click();
  assert.ok(await page.locator("#shift-replay").isDisabled());
  const still = await state();
  await page.clock.runFor(700);
  await page.locator(".languages [lang=zh-CN]").click();
  assert.deepEqual(await state(), still);
  await checkStep(page, "waiting");
  await page.locator("#motion").click();
  assert.ok(await page.locator("#shift-replay").isEnabled());
  await page.clock.runFor(650);
  assert.ok((await state()).phase > still.phase);
  await checkStep(page, "second");
  await page.locator("#shift-replay").click();
  assert.deepEqual(await state(), start);
  await checkStep(page, "waiting");
  await page.clock.runFor(1700);
  const waiting = await state();
  await page.clock.runFor(8000);
  const done = await state();
  assert.equal(done.phase, 1);
  await checkStep(page, "done");
  assert.equal(done.b, waiting.b);
  assert.notEqual(done.a, waiting.a);
  await page.locator("button[data-budget='8']").click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.runFor(500);
  await checkWindow(page, "zh", 8);
  assert.ok(await page.locator("#shift-replay").isDisabled());
  assert.equal((await state()).phase, 1);
  assert.equal((await state()).a, waiting.a);
});

test("without JavaScript the main links still work and replay controls stay hidden", async t => {
  const page = await open(t, 360, "reduce", false);
  await page.goto(home);
  assert.ok(await page.locator("#shift-controls").isHidden());
  assert.ok(await page.locator("#launch").isHidden());
  await link(page, "#night-shift", site + "/signal-yard/shift/", { lang: "en", budget: 12 });
  await link(page, "#skill-test", site + "/signal-yard/shift/", { lang: "en", view: "skills" });
  await link(page, "#signal-yard .source", code + "signal-yard");
  for (const selector of ["#night-shift", "#skill-test", "#signal-yard .source"]) {
    await page.locator(selector).click({ trial: true });
  }
  await checkWidth(page);
});

test("a mismatched refund can still be repaired and navigated back to the gallery", async t => {
  const page = await open(t, 390);
  await page.goto(home + "#zh");
  await checkLanguage(page, "zh");
  await page.locator("#refund").click();
  await page.locator("#lab").waitFor();
  const decision = () => page.locator("#paper").getAttribute("data-decision");
  await page.locator('[data-wording="rewrite"]').click();
  assert.equal(new URL(page.url()).searchParams.get("case"), "both");
  assert.equal(await decision(), "refresh_source");
  await page.locator("#fix").click();
  assert.equal(await decision(), "rewrite");
  await page.locator("#en").click();
  await page.locator("#fix").click();
  assert.equal(await decision(), "ready_for_review");
  assert.equal(new URL(page.url()).searchParams.get("case"), "verbatim");
  await link(page, "#pip", site + "/triage-desk/", { lang: "en", followup: "late" });
  await page.locator("#home").click();
  await page.locator("#night-shift").waitFor();
  await checkLanguage(page, "en");
  await checkWindow(page, "en", 12);
  await checkWidth(page);
});

test("mobile and desktop breakpoints keep the controls in view", async t => {
  const page = await open(t, 320);
  await page.goto(home + "?budget=8&lang=zh");
  for (const lang of ["zh-CN", "en"]) {
    await page.locator('.languages button[lang="' + lang + '"]').click();
    for (const width of [320, 375, 540, 700, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      await checkWidth(page);
      const clipped = await page.locator("#signal-yard :is(a,button), #returns, #refund")
        .evaluateAll(nodes => nodes.filter(el => {
          const rect = el.getBoundingClientRect();
          return rect.width === 0 || rect.left < -1 || rect.right > innerWidth + 1;
        }).map(el => el.id || el.className || el.textContent.trim()));
      assert.deepEqual(clipped, [], lang + " at " + width);
    }
  }
});

test("the store recording keeps its playhead across languages, links and screen sizes", async t => {
  const page = await open(t, 1140);
  await page.goto(home + "?lang=en&film=shop");
  const panel = page.locator("#return-player");
  const video = panel.locator("video");
  assert.ok(await panel.isVisible());
  await page.waitForFunction(() => document.querySelector("#return-player video").readyState >= 1);
  const duration = await video.evaluate(el => el.duration);
  assert.ok(Math.abs(duration - 36) < 0.15);
  assert.ok(await video.evaluate(el => el.paused));
  await video.evaluate(el => { el.currentTime = 26; });
  await page.locator("#film-lang").click();
  await link(page, "#film-file", home + "shop/zh.mp4");
  await link(page, ".film-try", site + "/triage-desk/returns/", { lang: "zh", view: "shop" });
  await page.setViewportSize({ width: 390, height: 818 });
  await page.waitForFunction(() => {
    const el = document.querySelector("#return-player video");
    return el.src.endsWith("/shop/zh-mobile.mp4") && Math.abs(el.currentTime - 26) < 0.1;
  });
  assert.ok(await video.evaluate(el => el.paused));
  await checkWidth(page);
  await page.locator("#film-exit").click();
  await page.waitForFunction(() => !document.querySelector("#return-player video").hasAttribute("src"));
  await page.locator("#return-film").click();
  await link(page, "#film-file", home + "returns/zh-mobile.mp4");
  assert.equal(new URL(await page.locator(".film-try").getAttribute("href")).searchParams.has("view"), false);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#return-player video").hasAttribute("src"));
  await page.locator("#shop-film").click();
  assert.equal(new URL(page.url()).searchParams.get("film"), "shop");
  await link(page, "#film-file", home + "shop/zh-mobile.mp4");
});

test("the returns recording loads on demand and follows the gallery language", async t => {
  const page = await open(t, 375, "no-preference");
  const media = [];
  page.on("request", request => {
    if (request.url().endsWith(".mp4")) media.push(request.url());
  });
  await page.goto(home + "?lang=zh");
  const viewer = page.locator("#return-player");
  const video = viewer.locator("video");
  assert.deepEqual(media, []);
  assert.equal(await video.getAttribute("src"), null);
  await page.locator("#return-film").click();
  assert.equal(await viewer.isVisible(), true);
  assert.equal(new URL(page.url()).searchParams.get("film"), "returns");
  assert.equal(await video.getAttribute("src"), home + "returns/zh-mobile.mp4");
  assert.equal(await page.locator(".parcel-van").evaluate(el => getComputedStyle(el).animationName), "none");
  await page.locator("#film-lang").click();
  assert.equal(await video.getAttribute("src"), home + "returns/en-mobile.mp4");
  await page.setViewportSize({ width: 1180, height: 790 });
  await page.waitForFunction(() => document.querySelector("#return-player video").src.endsWith("/en.mp4"));
  await page.setViewportSize({ width: 375, height: 780 });
  await page.waitForFunction(() => document.querySelector("#return-player video").src.endsWith("/en-mobile.mp4"));
  await link(page, ".film-try", site + "/triage-desk/returns/", { lang: "en" });
  await page.keyboard.press("Escape");
  await viewer.waitFor({ state: "hidden" });
  await page.waitForFunction(() => !document.querySelector("#return-player video").hasAttribute("src"));
  assert.equal(new URL(page.url()).searchParams.has("film"), false);
  await link(page, "#aftercare", site + "/triage-desk/returns/", { lang: "en" });
  await checkWidth(page);

  await page.goto(home + "?lang=zh&film=returns");
  assert.equal(await viewer.isVisible(), true);
  assert.equal(await video.evaluate(el => el.paused), true);
  await link(page, "#film-file", home + "returns/zh-mobile.mp4");
  await page.locator("#film-exit").click();
  await checkWidth(page);
});
