const language = document.querySelector(".languages");
const motion = document.querySelector("#motion");
const demos = document.querySelectorAll(".demo");
const sources = document.querySelectorAll(".source, footer a");
const labels = Array.from(document.querySelectorAll("[data-zh]"), node => ({
  node, en: node.textContent, zh: node.dataset.zh
}));
const illustrations = Array.from(document.querySelectorAll(".demo img"), img => ({
  img, original: img.getAttribute("src")
}));

function readLanguage() {
  const query = new URLSearchParams(location.search);
  const code = query.get("lang") || location.hash.slice(1);
  return /^(zh(-cn|-hans)?|cn)$/i.test(code) ? "zh-CN" : "en";
}

function rememberSelection(url) {
  try {
    history.replaceState(history.state, "", url);
  } catch {
    // A local preview may disallow history changes. The controls still work.
  }
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let paused = false;

function updateMotion() {
  const zh = document.documentElement.lang === "zh-CN";
  const text = paused
    ? (zh ? "播放动画" : "Play animations")
    : (zh ? "暂停动画" : "Pause animations");
  motion.classList.toggle("stopped", paused);
  motion.querySelector("span").textContent = text;
  motion.title = text;

  // Give the still frame its own cache key. Some image decoders share
  // an animation timeline between fragment URLs of the same SVG.
  document.documentElement.toggleAttribute("data-still", paused || reducedMotion.matches || !!document.querySelector("dialog[open]"));
  document.dispatchEvent(new Event("gallerymotion"));
  for (const { img, original } of illustrations) {
    const file = zh && img.dataset.zhSrc ? img.dataset.zhSrc : original;
    const freeze = paused || reducedMotion.matches || document.querySelector("#reel")?.open;
    const src = file + (freeze ? "?frame=still#still" : "");
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
  }
}

function render(lang) {
  const zh = lang === "zh-CN";
  document.documentElement.lang = lang;
  for (const item of labels) item.node.textContent = zh ? item.zh : item.en;
  document.title = document.querySelector("h1").textContent + " · SenSMon3";
  for (const button of language.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(lang === button.lang));
  }
  for (const demo of demos) demo.search = zh ? "?lang=zh" : "";
  for (const link of document.querySelectorAll("[data-path]")) {
    const href = new URL(link.href);
    href.searchParams.set("lang", zh ? "zh" : "en");
    link.href = href.href;
  }
  for (const link of sources) {
    const repo = link.pathname.split("/").slice(0, 3).join("/");
    link.pathname = repo + (zh ? "/blob/main/README.zh-CN.md" : "");
  }
  updateMotion();
  document.dispatchEvent(new Event("gallerylanguage"));
}

language.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const url = new URL(location.href);
  if (button.lang === "zh-CN") url.searchParams.set("lang", "zh");
  else url.searchParams.delete("lang");
  if (/^#(en|zh(-cn|-hans)?|cn)$/i.test(url.hash)) url.hash = "";
  rememberSelection(url);
  render(button.lang);
});
motion.addEventListener("click", () => {
  paused = !paused;
  updateMotion();
});
reducedMotion.addEventListener("change", updateMotion);
window.addEventListener("hashchange", () => render(readLanguage()));
window.addEventListener("popstate", () => render(readLanguage()));
render(readLanguage());
language.hidden = motion.hidden = false;

/* Two recorded "resume" paths from Signal Yard v0.2.0, docs/shift/runs.json.
   The illustrated replay uses the recorded event times, not wall-clock sleeps. */
(() => {
  const $ = id => document.getElementById(id);
  const yard = $("signal-yard");
  const start = $("night-shift");
  const buttons = Array.from(yard.querySelectorAll("[data-budget]"));
  const runs = [
    {budget: 8, state: "failed", calls: [429], wake: null, localReply: 1},
    {budget: 12, state: "done", calls: [429, 200], wake: 8, localReply: 1}
  ];
  const ready = Boolean($("scene").querySelector("#trainA"));
  const replay = $("shift-replay");
  const chosen = () => runs.find(r => String(r.budget) === new URL(location.href).searchParams.get("budget")) || runs[1];
  const ease = value => {
    const p = Math.min(1, Math.max(value, 0));
    return p * p * (3 - 2 * p);
  };
  const translate = (name, x, y) => $(name).setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
  let row = chosen();
  let elapsed = 0;
  let tickId, lastTime;
  let visible = true;

  function describe() {
    const zh = document.documentElement.lang === "zh-CN";
    const url = new URL(start.href);
    url.searchParams.set("budget", row.budget);
    start.href = url.href;
    yard.dataset.budget = String(row.budget);
    yard.dataset.state = row.state;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(row.budget === Number(button.dataset.budget)));
    }
    replay.title = zh ? "重播这两单" : "Replay both jobs";
    replay.setAttribute("aria-label", replay.title);
  }

  const outcomes = {
    waiting: ["A17 waits", "A17 等待中"],
    second: ["B04 answered", "B04 已答复"],
    done: ["B04 first, then A17", "先回 B04，再回 A17"],
    stop: ["No retry for A17", "A17 不再重试"],
    local: ["Only B04 answered", "仅 B04 有答复"]
  };

  function report(clear, waiting) {
    // A deadline equal to the wait is rejected with the original 429.
    const local = elapsed >= row.localReply;
    const step = clear ? "done" : waiting ? (local ? "second" : "waiting") : (local ? "local" : "stop");
    const summary = outcomes[step][document.documentElement.lang === "zh-CN" ? 1 : 0];
    if (yard.dataset.step === step && $("shift-summary").textContent === summary) return;
    yard.dataset.step = step;
    $("shift-calls").textContent = clear ? row.calls.join(" → ") : String(row.calls[0]);
    $("shift-summary").textContent = summary;
  }

  function draw() {
    if (!ready) return;
    const progress = elapsed / (row.wake ? 9.18 : 2.18);
    const clear = row.wake !== null && elapsed >= row.wake;
    const waiting = row.wake !== null && !clear;
    const time = Math.floor(Math.min(row.wake || 1, elapsed));
    report(clear, waiting);
    yard.dataset.phase = progress.toFixed(4);
    translate("trainA", 258 + 91 * ease(elapsed / .82) + (clear ? 455 * ease((elapsed - row.wake) / 1.14) : 0), 238);
    translate("trainB", 242 + 522 * ease(elapsed / 1.12), 345);
    translate("cloud", progress * 44, 0);
    translate("flock", progress * 575 - 60, 27 * Math.cos(progress * 5));
    translate("flies", 5 * Math.sin(progress * 8), 6 * Math.sin(progress * 5));
    $("hands").setAttribute("transform", "rotate(" + time * 6 + " 27 -80)");
    $("red").setAttribute("fill", clear ? "#533943" : "#ff6759");
    $("green").setAttribute("fill", clear ? "#53f3bf" : "#254954");
    $("glow").setAttribute("cy", clear ? 179 : 157);
    $("glow").setAttribute("opacity", .65 + .24 * Math.sin(elapsed * 5));
    $("trainA").setAttribute("opacity", row.wake ? 1 : .50);
    const board = clear ? "200 · OK" : waiting ? "429 · " + (row.wake - time) + "s" : "429 · STOP";
    if ($("display").textContent !== board) {
      $("display").textContent = board;
      const color = clear ? "#91f3d1" : waiting ? "#ffdc91" : "#ffaea0";
      $("display").setAttribute("fill", color);
      $("dot").setAttribute("fill", color);
    }
    $("dot").setAttribute("width", waiting ? Math.round(110 * elapsed / row.wake) : 110);
  }

  function tick(now) {
    if (lastTime != null) elapsed += Math.min(.2, (now - lastTime) / 1000);
    lastTime = now;
    const end = row.wake ? 9.18 : 2.18;
    elapsed = Math.min(elapsed, end);
    draw();
    if (elapsed < end) tickId = requestAnimationFrame(tick);
  }

  function motionChanged(restart = false) {
    if (!ready) return;
    cancelAnimationFrame(tickId);
    replay.disabled = paused || reducedMotion.matches;
    lastTime = null;
    const end = row.wake ? 9.18 : 2.18;
    if (reducedMotion.matches || (restart && paused)) elapsed = end;
    else if (restart) elapsed = 0;
    draw();
    if (!document.documentElement.hasAttribute("data-still") && !document.hidden && visible && elapsed < end) {
      tickId = requestAnimationFrame(tick);
    }
  }

  function select(run) {
    row = run;
    describe();
    motionChanged(true);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const url = new URL(location.href);
      url.searchParams.set("budget", button.dataset.budget);
      rememberSelection(url);
      select(runs.find(item => item.budget === Number(button.dataset.budget)));
    });
  }
  replay.addEventListener("click", () => motionChanged(true));
  document.addEventListener("gallerylanguage", describe);
  window.addEventListener("popstate", () => select(chosen()));
  document.addEventListener("gallerymotion", () => motionChanged());
  document.addEventListener("visibilitychange", () => motionChanged());
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      motionChanged();
    }).observe(yard);
  }
  $("shift-controls").hidden = !ready;
  select(row);
})();

// Each film has synchronized desktop and mobile cuts in both languages.
// Select a source only when the viewer opens a film.
(() => {
  const films = {
    returns: document.getElementById("return-film"),
    shop: document.getElementById("shop-film")
  };
  const panel = document.getElementById("return-player");
  const player = panel.querySelector("video");
  const file = document.getElementById("film-file");
  const exit = document.getElementById("film-exit");
  const portrait = window.matchMedia("(orientation: portrait) and (max-width: 700px)");
  let cursor = 0;
  let active = "returns";
  let resumeAt = 0;
  const tryLink = panel.querySelector(".film-try");

  function source() {
    const lang = document.documentElement.lang === "zh-CN" ? "zh" : "en";
    for (const [kind, link] of Object.entries(films)) {
      link.href = kind + "/" + lang + (portrait.matches ? "-mobile" : "") + ".mp4";
    }
    file.href = films[active].href;
    const isShop = active === "shop";
    const zh = lang === "zh";
    document.getElementById("return-title").textContent = isShop
      ? (zh ? "Vendure · 退款回执" : "Vendure · Refund lookup")
      : (zh ? "退货台 · 本机实录" : "Returns · Local recording");
    tryLink.href = document.getElementById(isShop ? "shop-preview" : "aftercare").href;
    player.lang = lang;
  }
  function loadAt(seconds, playing) {
    const current = ++cursor;
    resumeAt = seconds;
    player.onloadedmetadata = () => {
      if (current !== cursor) return;
      if (seconds > 0) player.currentTime = Math.min(seconds, player.duration);
      resumeAt = 0;
    };
    player.src = file.href;
    player.preload = "metadata";
    if (playing) player.play().catch(() => { /* leave native controls available */ });
  }
  function openFilm(kind, play) {
    if (panel.open || document.querySelector("#reel[open]")) return;
    active = kind;
    source();
    const url = new URL(location.href);
    url.searchParams.set("film", kind);
    rememberSelection(url);
    panel.showModal();
    updateMotion();
    loadAt(0, play);
  }
  for (const [kind, launch] of Object.entries(films)) {
    launch.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !panel.showModal) return;
      event.preventDefault();
      openFilm(kind, true);
    });
  }
  document.getElementById("film-lang").addEventListener("click", () => {
    const code = document.documentElement.lang === "zh-CN" ? "en" : "zh-CN";
    language.querySelector('[lang="' + code + '"]').click();
  });
  exit.addEventListener("click", () => panel.close());
  panel.addEventListener("close", () => {
    ++cursor;
    player.pause();
    player.onloadedmetadata = null;
    player.removeAttribute("src");
    player.load();
    const url = new URL(location.href);
    url.searchParams.delete("film");
    rememberSelection(url);
    updateMotion();
  });
  function syncSource() {
    const old = file.href;
    source();
    if (panel.open && old !== file.href) loadAt(resumeAt || player.currentTime, !player.paused);
  }
  document.addEventListener("gallerylanguage", syncSource);
  portrait.addEventListener("change", syncSource);
  panel.addEventListener("click", event => {
    if (event.target !== panel) return;
    const area = panel.getBoundingClientRect();
    if (event.clientX < area.left || event.clientX > area.right ||
        event.clientY < area.top || event.clientY > area.bottom) panel.close();
  });
  source();
  const query = new URLSearchParams(location.search);
  const kind = query.get("film");
  if (panel.showModal && Object.hasOwn(films, kind) && !query.has("watch")) openFilm(kind, false);
})();
