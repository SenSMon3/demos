import { caseId, controls, correction, days, traces } from "./cases.mjs";

const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const staticText = all("[data-zh]").map(el => [el, el.textContent, el.dataset.zh]);
const params = new URL(location.href).searchParams;
const small = matchMedia("(max-width: 700px)");
const compact = matchMedia("(max-width: 1000px)");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const stations = all(".port");
const serviceSlugs = ["source-window", "triage-desk", "redis-inference-queue", "model-ferry"];
let zh = /^(zh(-cn|-hans)?|cn)$/i.test(params.get("lang"));
let current, runs;
let t = 0, raf = 0, last = 0, phase = -1, playing = false;
let hideNotice, failed = false;
const duration = 10900;
const steps = [0, .17, .33, .50, .70, .88];
const places = [0, 1, 2, 3, 0, 0];
const say = (en, cn) => zh ? cn : en;
const icon = (id, name) => $(id + " use").setAttribute("href", "#" + name);

function messages() {
  const a = days(current.source.quote);
  const b = days(current.active.quote);
  const words = current.verbatim
    ? say("The draft quotes the saved policy.", "模型照抄了之前查到的条款。")
    : say("The model rewords the saved line.", "模型把原文换了个说法。");
  return [
    say("The handbook says " + a + " business days.", "查到的退款周期是 " + a + " 个工作日。"),
    say("The desk opens a ticket and suggests a route.", "客服建好工单，系统建议了处理分组。"),
    compact.matches ? say("2 submissions, 1 job, 1 model call.", "提交 2 次，复用 1 个任务，只调 1 次模型。")
                    : say("Redis reuses the job when the client retries.", "客户端重试，Redis 返回同一个任务。"),
    a !== b ? say("Mid-draft, the policy changes to 3 days.", "草稿还没写完，条款改成了 3 个工作日。") : words,
    a !== b ? say("Line 4 has changed. This draft is out of date.", "第 4 行改了。这份草稿引用的是旧条款。")
            : say("The source is current. Check the wording.", "引用的条款没变，接着核对措辞。"),
    {
      refresh_source: say("Stop here. Read the new policy first.", "先拦下这封回复，重新查条款。"),
      rewrite: say("Ask for the exact line before review.", "措辞变了，按原文重写后再送审。"),
      ready_for_review: say("A person can review it now. Nothing was sent.", "可以交给人工复核了。没有发送邮件。")
    }[current.decision]
  ];
}

function syncURL() {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("lang", zh ? "zh" : "en");
  if (current) url.searchParams.set("case", current.id);
  history.replaceState(null, "", url);
}

function updateLabels() {
  document.documentElement.lang = zh ? "zh-CN" : "en";
  staticText.forEach(([node, a, b]) => node.textContent = say(a, b));
  document.title = $("h1").textContent + " · SenSMon3";
  $("#zh").setAttribute("aria-pressed", zh);
  $("#en").setAttribute("aria-pressed", !zh);
  $("#home").href = "../?lang=" + say("en", "zh");
  $("#pip").href = "https://sensmon3.github.io/triage-desk/?lang=" + say("en", "zh") + "&followup=late";
  $("#local").href = "https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-lab" + say("", ".zh-CN") + ".md";
  $("#skip").setAttribute("aria-label", say("Skip to result", "跳到结果"));
  $("#skip").title = $("#skip").getAttribute("aria-label");
  $("#scrub").setAttribute("aria-label", say("Replay position", "回放进度"));
  $("#map").setAttribute("aria-label", say("One ticket, four services", "一张工单，四个服务"));
  $("#loader").textContent = say("Loading six local traces…", "正在读取六条运行记录…");
  for (const p of stations)
    p.setAttribute("aria-label", say("Jump to ", "跳到 ") + p.querySelector("span").textContent);
}

function setQuote(el, text, paraphrased) {
  const n = days(text);
  const unit = say(n === 10 ? "ten business days" : "three business days", n + " 个工作日");
  const cn = paraphrased ? "这笔退款会在 " + unit + "内退回原支付账户。" : "退款将在 " + unit + "内原路退回。";
  const [before, after] = say(text, cn).split(unit);
  const hl = document.createElement("mark");
  hl.textContent = unit;
  el.replaceChildren(before, hl, after);
}

function outcome() {
  const [scope, wording] = controls(current.id);
  for (const el of all("[data-window]")) el.setAttribute("aria-pressed", el.dataset.window === scope);
  for (const el of all("[data-wording]")) el.setAttribute("aria-pressed", el.dataset.wording === wording);
  const { draft, source, active, decision, provider_calls: calls, jobs, submissions } = current;
  const lead = staticText.find(([node]) => node.id === "lead");
  $("#lead").textContent = scope === "change" ? say(lead[1], lead[2]) : say(
    "The policy stays at " + days(source.quote) + " business days. Can the model put it in its own words?",
    "这次条款没改，还是 " + days(source.quote) + " 个工作日。模型能换个说法吗？"
  );
  $("#old").textContent = say("based on ", "引用 ") + source.revision.slice(0, 7);
  $("#now").textContent = active.path + ":" + active.start + " · " + active.revision.slice(0, 7);
  $("#paper").dataset.decision = decision;
  setQuote($("#draft"), draft, !current.verbatim);
  setQuote($("#policy"), active.quote, false);
  const result = {
    refresh_source: [
      "stop", say("Outdated draft", "拦下了旧回复"),
      current.verbatim
        ? say("A perfect quote, but the policy changed. Read the latest version before drafting again.", "引用和旧版一字不差。现在只要 3 个工作日，得重新起草。")
        : say("The source changed and the model reworded it. Refresh the source first.", "条款改了，模型也换了说法。先更新引用，再核对措辞。"),
      say("Read the new policy", "按新条款再试")
    ],
    rewrite: [
      "pen", say("Reworded draft", "需要重写"),
      say("The timing is right. For this reply the desk requires the exact sentence from the handbook.", "天数没错。这类退款答复要求逐字引用条款，不能改写。"),
      say("Use the exact quote", "换成原文")
    ],
    ready_for_review: [
      "tick", say("Ready for review", "可以送审"),
      say("The source is current and the quote matches. A person still has to check the reply.", "条款仍然有效，草稿和原文一致。接下来由客服确认，系统不会自动发信。"),
      say("Check the record", "查看核对记录")
    ]
  }[decision];
  icon("#result-heading", result[0]);
  $("#result-heading span").textContent = result[1];
  $("#reason").textContent = result[2];
  $("#fix span").textContent = result[3];
  $("#outcome").textContent = decision;
  $("#counts").textContent = say(
    submissions + " submissions · " + jobs + " job · " + calls + " model call",
    "提交 " + submissions + " 次 · " + jobs + " 个任务 · 调用 " + calls + " 次"
  );
  $("#raw").textContent = JSON.stringify(current, null, 2);
  $("#raw").scrollTop = 0;
  const descriptions = [
    say("Save returns.md, line 4 and its revision. Compare the active revision again before review.", "记下 returns.md 第 4 行和版本号。送审前再查一次现行版本。"),
    say("Record the question and get a suggested route. No refund is issued.", "保存客户问题，建议处理分组。这里没有执行退款。"),
    say("Submit twice with one key. Both submissions resolve to the same job.", "用同一个幂等键提交两次，拿到的是同一个任务。"),
    say("Route one request to a scripted provider. The example checks the reply against the policy.", "网关转发一次请求。上游按预设的句子回答，示例程序负责核对。")
  ];
  $("#steps").replaceChildren(...descriptions.map((text, i) => {
    const line = document.createElement("div");
    const a = document.createElement("a");
    a.href = "https://sensmon3.github.io/" + serviceSlugs[i] + "/?lang=" + say("en", "zh");
    a.textContent = stations[i].querySelector("span").textContent + " ↗";
    const p = document.createElement("p");
    p.textContent = text;
    line.append(a, p);
    return line;
  }));
}

function fitRoute() {
  const d = small.matches
    ? "M250 25 Q500 4 750 25 Q1010 79 750 135 Q500 109 250 135 Q-10 80 250 25"
    : "M125 35 Q250 10 375 35 Q500 10 625 35 Q750 10 875 35";
  $("#track").setAttribute("d", d);
  $("#taken").setAttribute("d", d);
  draw(true);
}

// The scrubber is a playback clock. The recording has no timing metrics.
function draw(force = false) {
  let i = 0;
  while (i + 1 < steps.length && steps[i + 1] <= t) i++;
  if (phase !== i || force) {
    phase = i;
    $("#map").dataset.scene = i;
    $("#step").textContent = "0" + (i + 1) + " / 06";
    $("#voice").textContent = messages()[i];
    stations.forEach((el, k) => {
      if (k === places[i]) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    const n = days(i < 3 ? current.source.quote : current.active.quote);
    $("#number").textContent = n;
    $("#map").dataset.current = n;
  }
  const segment = Math.min(i, 3);
  const raw = (t - steps[segment]) / (steps[segment + 1] - steps[segment]);
  const p = Math.min(1, Math.max(0, (raw - (i === 3 ? .08 : .4)) / (i === 3 ? .92 : .6)));
  const easing = p * p * (3 - 2 * p);
  const points = small.matches ? [[250,25],[750,25],[750,135],[250,135],[250,25]]
                              : [[125,35],[375,35],[625,35],[875,35],[125,35]];
  const mid = small.matches ? [[500,4],[1010,79],[500,109],[-10,80]]
                           : [[250,10],[500,10],[750,10],[500,10]];
  const [x,y] = [0,1].map(j => (1-easing) ** 2 * points[segment][j] +
    2 * (1-easing) * easing * mid[segment][j] + easing ** 2 * points[segment+1][j]);
  const bird = $(".flight");
  bird.style.left = x / 10 + "%";
  bird.style.top = (small.matches ? y : Math.max(33, y + 3)) / 2.2 + "%";
  bird.classList.toggle("returning", small.matches ? segment >= 2 : segment === 3);
  const taken = $("#taken");
  const complete = points.slice(0, segment + 1).map(([a,b], k) => k === 0
    ? "M" + a + " " + b
    : "Q" + mid[k-1].join(" ") + " " + a + " " + b).join(" ");
  const c = mid[segment].map((v,j) => points[segment][j]*(1-easing) + v*easing);
  taken.setAttribute("d", !small.matches && segment === 3 ? complete : complete + " Q" + c.join(" ") + " " + x + " " + y);
  $("#scrub").value = Math.round(t * 1000);
  $("#scrub").style.setProperty("--p", t * 100 + "%");
}

function play(value) {
  playing = value;
  cancelAnimationFrame(raf);
  const name = value ? say("Pause", "暂停") : t === 1 ? say("Replay", "重播") : say("Play", "播放");
  $("#map").classList.toggle("playing", playing);
  $("#skip").disabled = t === 1;
  icon("#playback", value ? "pause" : t === 1 ? "again" : "play");
  $("#playback").setAttribute("aria-label", name);
  $("#playback").title = name;
  if (value) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

function tick(now) {
  if (!playing) return;
  t = Math.min(1, t + Math.min(120, Math.max(0, now - last)) / duration);
  last = now;
  draw();
  if (t >= 1) play(false);
  else raf = requestAnimationFrame(tick);
}

function jump(at, autoplay = false) {
  t = at;
  draw(true);
  play(autoplay);
}

function choose(id) {
  if (!runs.has(id)) return;
  current = runs.get(id);
  syncURL();
  outcome();
  jump(reduce.matches ? 1 : 0, !reduce.matches);
}

function translate(cn) {
  zh = cn;
  updateLabels();
  if (failed) { syncURL(); loadError(); return; }
  if (current) {
    syncURL();
    outcome();
    draw(true);
    play(playing);
  }
}

function wire() {
  $("#playback").onclick = () => jump(t === 1 ? 0 : t, !playing);
  $("#skip").onclick = () => jump(1);
  $("#scrub").addEventListener("input", event => jump(Number(event.target.value)/1000));
  stations.forEach((button, i) => button.onclick = () => jump(steps[i]));
  for (const btn of all("#choices button")) btn.addEventListener("click", () => {
    const [scope, wording] = controls(current.id);
    choose(caseId(btn.dataset.window || scope, btn.dataset.wording || wording));
  });
  $("#fix").onclick = () => {
    const next = correction(current);
    if (next) {
      choose(next);
      // Keep the changed verdict in view. Focus stays on the new next step.
      $("#result-heading").setAttribute("tabindex", "-1");
      $("#result-heading").focus({preventScroll:true});
    } else {
      $("#trace").open = true;
      $("#trace summary").focus({preventScroll:true});
      $("#trace").scrollIntoView({block:"nearest", behavior:reduce.matches ? "instant" : "smooth"});
    }
  };
  $("#share").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $("#notice").textContent = say("Link copied", "已复制链接");
    } catch {
      $("#notice").textContent = location.href;
    }
    clearTimeout(hideNotice);
    hideNotice = setTimeout(() => $("#notice").replaceChildren(), 4000);
  };
  small.addEventListener("change", fitRoute);
  compact.addEventListener("change", () => draw(true));
  reduce.addEventListener("change", () => { if (reduce.matches) jump(1); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) play(false); });
}

updateLabels();
$("#zh").onclick = () => translate(true);
$("#en").onclick = () => translate(false);
$("#share").disabled = true;
async function init() {
  const response = await fetch("refund-lab.json");
  if (!response.ok) throw new Error("Trace HTTP " + response.status);
  runs = traces(await response.json());
  $("#loader").hidden = true;
  $("#lab").hidden = false;
  updateLabels();
  wire();
  $("#share").disabled = false;
  choose(runs.has(params.get("case")) ? params.get("case") : "stale");
  fitRoute();
}
function loadError() {
  failed = true;
  $("#share").hidden = true;
  $("#lab").hidden = true;
  $("#loader").hidden = false;
  $("#loader").textContent = say("Could not verify the recording. ", "运行记录加载或核对失败。");
  const a = document.createElement("a");
  a.href = $("#local").href;
  a.textContent = say("Read the experiment", "查看实验记录");
  $("#loader").append(a);
}
init().catch(loadError);
