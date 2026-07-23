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
  for (const { img, original } of illustrations) {
    const file = zh && img.dataset.zhSrc ? img.dataset.zhSrc : original;
    const src = file + (paused || reducedMotion.matches ? "?frame=still#still" : "");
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
  for (const link of sources) {
    const repo = link.pathname.split("/").slice(0, 3).join("/");
    link.pathname = repo + (zh ? "/blob/main/README.zh-CN.md" : "");
  }
  updateMotion();
}

language.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const url = new URL(location.href);
  if (button.lang === "zh-CN") url.searchParams.set("lang", "zh");
  else url.searchParams.delete("lang");
  if (/^#(en|zh(-cn|-hans)?|cn)$/i.test(url.hash)) url.hash = "";
  history.replaceState(null, "", url);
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
