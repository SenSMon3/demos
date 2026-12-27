import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { caseId, controls, correction, days, decision, traces } from "../docs/refund/cases.mjs";

const root = new URL("../docs/refund/", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const recorded = JSON.parse(read("refund-lab.json"));
const demo = traces(recorded);
const outcomes = {
  stale: ["change", "copy", "refresh_source", "verbatim"],
  both: ["change", "rewrite", "refresh_source", "paraphrase"],
  steady_ten: ["ten", "copy", "ready_for_review", null],
  verbatim: ["three", "copy", "ready_for_review", null],
  paraphrase_ten: ["ten", "rewrite", "rewrite", "steady_ten"],
  paraphrase: ["three", "rewrite", "rewrite", "verbatim"]
};

for (const [id, [scope, wording, action, next]] of Object.entries(outcomes)) {
  test(id + " maps to a single recording and a safe next action", () => {
    const row = demo.get(id);
    assert.deepEqual(controls(id), [scope, wording]);
    assert.equal(caseId(scope, wording), id);
    assert.equal(decision(row), action);
    assert.equal(correction(row), next);
    assert.equal(days(row.draft), scope === "three" ? 3 : 10);
    assert.equal(days(row.active.quote), scope === "ten" ? 10 : 3);
    assert.equal(row.jobs, 1);
    assert.equal(row.submissions, 2);
    assert.equal(row.provider_calls, 1);
  });
}

test("a changed revision takes priority over a wording mismatch", () => {
  const original = demo.get("verbatim");
  const active = { ...original.active, revision: "different" };
  assert.equal(decision({ ...original, active, draft: "Write something else" }), "refresh_source");
  assert.equal(decision({ ...original, draft: "  " + original.draft + "\n" }), "ready_for_review");
  assert.equal(decision({ ...original, source_check: "missing" }), "refresh_source");
});

test("a reworded and stale draft needs two separate repairs", () => {
  let row = demo.get("both");
  const path = [];
  while (row && path.length < 5) {
    path.push(row.decision);
    row = demo.get(correction(row));
  }
  assert.deepEqual(path, ["refresh_source", "rewrite", "ready_for_review"]);
});

test("the replay refuses incomplete or inconsistent evidence", () => {
  for (const change of [
    v => { v.provider = "online"; },
    v => v.cases.pop(),
    v => { v.cases[1].id = v.cases[0].id; },
    v => { v.cases[0].source_check = "unchanged"; },
    v => { v.cases[0].source.path = "../secret"; },
    v => { v.cases[0].source.start++; },
    v => { v.cases[0].jobs++; },
    v => { v.cases[0].provider_calls = 0; },
    v => { v.cases[1].decision = "ready_for_review"; },
    v => { v.cases[1].draft = "Invalid timing"; }
  ]) {
    const copy = structuredClone(recorded);
    change(copy);
    assert.throws(() => traces(copy));
  }
});

test("SVG symbols and control IDs are distinct, and the icons exist", () => {
  const html = read("index.html");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  const svg = read("harbor.svg");
  for (const [, file, id] of html.matchAll(/<use href="([^"]*)#([^"]+)"/g)) {
    assert.ok((file ? svg : html).includes('id="' + id + '"'), "Missing " + id);
  }
  for (const [, file] of html.matchAll(/\b(?:src|href)="([^":?#]+\.(?:js|svg|css|json))"/g)) {
    assert.ok(read(file).length, file);
  }
});
