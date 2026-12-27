"use strict";

(() => {
  // Each drawing has its own animation cycle. Seek that cycle and the caption
  // together, including when the visitor drags backwards or changes language.
  const chapters = [
    { slug: "signal-yard", duration: 12, cues: [
      [0, "How long do exports stay on file?", "导出的文件能留多久？"],
      [.23, "Wait, I meant the share link.", "等等，我问的是分享链接。"],
      [.61, "Only the new answer goes out. The link lasts 24 hours.", "旧回复被拦下。发出去的答案是「链接 24 小时后失效」。"]
    ] },
    { slug: "model-ferry", duration: 8.2, cues: [
      [0, "The first model still hasn’t sent a word.", "第一个模型迟迟没回一个字。"],
      [.36, "Time’s up. The gateway tries the backup.", "超时了。网关把请求交给备用模型。"],
      [.72, "The customer gets one complete answer.", "客户只收到一份完整的回答。"]
    ] },
    { slug: "triage-desk", duration: 7.2, cues: [
      [0, "One invoice. Two $249 charges.", "只有一张发票，卡上却扣了两笔 249 美元。"],
      [.29, "Pip finds both payments on the same order.", "Pip 查到，两笔扣款对应同一个订单。"],
      [.63, "Support approves a refund for the second charge.", "客服确认后，只退第二笔。"]
    ] },
    { slug: "tool-receipts", duration: 7, cues: [
      [0, "The printer just made a shipping label.", "打印机刚打出一张面单。"],
      [.33, "The worker crashed before it saved the receipt.", "回执还没保存，进程就崩了。"],
      [.62, "Same job ID. The printer skips the second copy.", "重试用了相同的任务编号，打印机没再打一张。"]
    ] },
    { slug: "source-window", duration: 6, cues: [
      [0, "The old answer says 10 business days for a refund.", "旧回答写着「退款在 10 个工作日内到账」。"],
      [.35, "The same paragraph now says 3 business days.", "同一段条款，现在写的是 3 个工作日。"],
      [.61, "Flag the old quote before the answer goes out.", "这条引用过期了，发出回答前先核对。"]
    ] },
    { slug: "redis-inference-queue", duration: 7.5, cues: [
      [0, "Worker A picks up a job.", "进程 A 取走了一个任务。"],
      [.29, "A crashes. Redis still has the pending job.", "A 崩了，Redis 里还留着这条待确认的任务。"],
      [.60, "Worker B takes over and saves the result.", "B 接手，把结果存了下来。"]
    ] },
    { slug: "batch-lane", duration: 5, cues: [
      [0, "Sixteen requests reach the queue together.", "16 个请求一起排进队列。"],
      [.35, "One CPU call handles the whole batch.", "合成一批，CPU 只调用一次模型。"],
      [.63, "Each caller gets its own result.", "结果拆开，逐一送回去。"]
    ] }
  ];
  const $ = id => document.getElementById(id);
  const dialog = $("reel");
  const range = $("position");
  const indexBar = $("chapters");
  const query = new URL(location.href);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const seconds = 7;
  const total = chapters.length * seconds;
  const cache = new Map();
  const text = (en, zh) => document.documentElement.lang === "zh-CN" ? zh : en;
  const time = t => "0:" + String(Math.floor(t)).padStart(2,"0");
  const pad = n => String(n).padStart(2,"0");
  const cards = Array.from(document.querySelectorAll(".grid article"));
  let current = -1;
  let position = 0;
  let playing = false;
  let ticket = 0;
  let origin;
  let handle;
  let effects = [];
  let ready = false;

  // Only load the gallery's own SVG files. Isolate their styles and duplicate IDs.
  function sourceFor(chapter) {
    const image = chapter.card.querySelector("img");
    return text(chapter.image, image.dataset.zhSrc || chapter.image);
  }
  async function art(src) {
    if (!/^art\/[\w.-]+\.svg$/.test(src) || location.protocol === "file:") return null;
    if (!cache.has(src)) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      cache.set(src, fetch(src, { credentials: "omit", redirect: "error", signal: controller.signal }).then(async response => {
        if (!response.ok) throw Error("Missing drawing");
        const doc = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
        const svg = doc.documentElement;
        if (svg.localName !== "svg" || svg.querySelector("script,foreignObject,image")) return null;
        return svg;
      }).catch(() => null).finally(() => clearTimeout(timeout)));
    }
    return cache.get(src);
  }

  function illustrationTime() {
    // Finish on the outcome, before the illustration resets for another loop.
    const chapter = chapters[current];
    const progress = Math.min(1, (position - current * seconds) / seconds);
    const cycle = Math.min(.90, progress * 1.01);
    for (const animation of effects) animation.currentTime = cycle * chapter.duration * 1000;
  }

  async function mount(chapter) {
    const id = ++ticket;
    const container = $("illustration");
    const src = sourceFor(chapter);
    effects = [];
    ready = false;
    const poster = document.createElement("img");
    poster.alt = "";
    poster.src = src + "?frame=still#still";
    container.className = chapter.card.className;
    container.replaceChildren(poster);
    if (!reduced.matches) {
      const svg = await art(src);
      if (id !== ticket || !dialog.open) return;
      if (svg) {
        const host = document.createElement("div");
        const shadow = host.attachShadow({ mode: "open" });
        const drawing = document.importNode(svg, true);
        drawing.setAttribute("width", "100%");
        drawing.setAttribute("height", "100%");
        drawing.style.display = "block";
        shadow.append(drawing);
        container.replaceChildren(host);
        effects = drawing.getAnimations({ subtree: true });
        for (const animation of effects) animation.pause();
      }
    }
    ready = true;
    illustrationTime();
    startClock();
  }

  function label(id, value) {
    const el = $(id);
    el.title = value;
    el.setAttribute("aria-label", value);
  }

  function controls() {
    const finished = position >= total;
    label("play", finished ? text("Replay", "重新播放") : playing ? text("Pause", "暂停") : text("Play", "播放"));
    $("play").querySelector("use").setAttribute("href", finished ? "#repeat" : playing ? "#pause" : "#triangle");
    $("play").dataset.state = finished ? "ended" : playing ? "playing" : "paused";
    $("backward").disabled = current === 0;
    $("forward").disabled = current === chapters.length - 1;
  }

  function remember(remove = false) {
    const u = new URL(location.href);
    if (remove) u.searchParams.delete("watch");
    else u.searchParams.set("watch", chapters[current].slug);
    try { history.replaceState(history.state, "", u.href); } catch { /* file preview */ }
  }

  function show(at, force = false) {
    position = Math.min(total, Math.max(0, at));
    const next = Math.min(chapters.length - 1, Math.floor(position / seconds));
    const chapter = chapters[next];
    if (next !== current || force) {
      current = next;
      $("number").textContent = pad(current + 1) + " / " + pad(chapters.length);
      $("project").textContent = chapter.title;
      const demo = new URL(chapter.card.querySelector(".demo").href);
      demo.searchParams.set("play", "1");
      $("try").href = demo.href;
      $("try").setAttribute("aria-label",text("Try ","试试 ") + chapter.title);
      for (const [i, item] of chapters.entries()) {
        item.btn.setAttribute("aria-current", String(current === i));
        const still = sourceFor(item) + "?frame=still#still";
        if (item.thumb.getAttribute("src") !== still) item.thumb.src = still;
      }
      const target = chapter.btn;
      indexBar.scrollLeft = target.offsetLeft - indexBar.offsetLeft - (indexBar.clientWidth - target.offsetWidth) / 2;
      remember();
      controls();
      mount(chapter);
    }
    const progress = (position - next * seconds) / seconds;
    const cue = chapter.cues.filter(c => c[0] <= progress).at(-1);
    const line = text(cue[1], cue[2]);
    if ($("subtitle").textContent !== line) $("subtitle").textContent = line;
    if ($("elapsed").textContent !== time(position)) {
      $("elapsed").textContent = time(position);
      range.setAttribute("aria-valuetext", chapter.title + " · " + time(position));
    }
    range.value = position;
    range.style.setProperty("--played", (100 * position / total) + "%");
    illustrationTime();
  }

  function startClock() {
    cancelAnimationFrame(handle);
    if (!playing || document.hidden || !ready || !dialog.open) return;
    origin = performance.now() - position * 1000;
    function tick(now) {
      const part = current;
      show((now - origin) / 1000);
      if (position >= total) setPlaying(false);
      else if (playing && current === part) handle = requestAnimationFrame(tick);
    }
    handle = requestAnimationFrame(tick);
  }
  function setPlaying(yes) {
    if (yes && position >= total) show(0);
    playing = yes;
    controls();
    startClock();
  }
  function go(i) {
    show(Math.min(chapters.length - 1, Math.max(0,i)) * seconds);
    controls();
    startClock();
  }
  function localize() {
    $("reel-lang").textContent = text("中文","EN");
    $("reel-lang").lang = text("zh-CN","en");
    label("dismiss", text("Close","关闭"));
    label("backward", text("Previous demo","上一个演示"));
    label("forward", text("Next demo","下一个演示"));
    label("position", text("Playback position","播放进度"));
    indexBar.setAttribute("aria-label", text("Choose a demo","选择演示"));
    if (dialog.open) show(position, true);
  }

  chapters.forEach((item,i) => {
    const card = cards.find(c => new URL(c.querySelector(".demo").href).pathname === "/" + item.slug + "/");
    item.card = card;
    item.image = illustrations.find(x => x.img === card.querySelector(".demo img")).original;
    item.title = card.querySelector("h2").textContent.trim();
    const btn = document.createElement("button");
    btn.type = "button";
    const img = document.createElement("img");
    img.alt = "";
    img.className = card.className;
    btn.append(img, document.createTextNode(item.title));
    item.btn = btn;
    item.thumb = img;
    btn.addEventListener("click", () => go(i));
    indexBar.append(btn);
  });

  function open(start = 0) {
    if (dialog.open) return;
    dialog.showModal();
    current = -1;
    position = start * seconds;
    updateMotion();
    localize();
    setPlaying(!reduced.matches);
    if (!reduced.matches) chapters.forEach(c => art(sourceFor(c)));
  }

  $("launch").addEventListener("click", () => open());
  $("dismiss").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    ticket++;
    playing = false;
    cancelAnimationFrame(handle);
    effects = [];
    $("illustration").replaceChildren();
    remember(true);
    updateMotion();
    $("launch").focus({ preventScroll: true });
  });
  $("play").addEventListener("click", () => setPlaying(!playing));
  $("forward").addEventListener("click", () => go(current + 1));
  $("backward").addEventListener("click", () => go(current - 1));
  $("reel-lang").addEventListener("click", () => {
    document.querySelector('.languages button[aria-pressed="false"]').click();
  });
  range.addEventListener("input", () => {
    setPlaying(false);
    show(Number(range.value));
    controls();
  });
  dialog.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target === range) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      go(current + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.key === " " && e.target === dialog) {
      e.preventDefault();
      setPlaying(!playing);
    }
  });
  document.addEventListener("visibilitychange", startClock);
  document.addEventListener("gallerylanguage", localize);
  reduced.addEventListener("change", () => {
    if (!dialog.open) return;
    if (reduced.matches) setPlaying(false);
    show(position, true);
  });
  $("launch").hidden = false;
  range.max = total;
  const watch = query.searchParams.get("watch");
  if (watch) open(Math.max(0, chapters.findIndex(c => c.slug === watch)));
})();
