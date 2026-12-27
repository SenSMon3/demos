// Mirrors examples/refund_case.py in Model Ferry. The policy check wins
// even when a draft is both outdated and incorrectly quoted.
export function decision(row) {
  if (row.source_check !== "unchanged" || row.source.revision !== row.active.revision)
    return "refresh_source";
  return row.draft.trim() === row.source.quote ? "ready_for_review" : "rewrite";
}

export const mapping = {
  ten: ["steady_ten", "paraphrase_ten"],
  change: ["stale", "both"],
  three: ["verbatim", "paraphrase"]
};

export function days(quote) {
  const match = quote.match(/\b(ten|three) business days\b/);
  if (!match) throw Error("Unknown refund window");
  return match[1] === "ten" ? 10 : 3;
}

export function traces(data) {
  if (data.schema !== 1 || data.provider !== "scripted" || data.cases.length !== 6)
    throw Error("Expected six local runs");
  const byId = new Map(data.cases.map(row => [row.id, row]));
  for (const [period, pair] of Object.entries(mapping)) {
    for (const [index, name] of pair.entries()) {
      const row = byId.get(name);
      const changed = period === "change";
      const sourceDays = period === "three" ? 3 : 10;
      const activeDays = period === "ten" ? 10 : 3;
      if (!row || row.source.path !== "returns.md" || row.source.start !== 4 ||
          row.source.end !== 4 || row.active.path !== "returns.md" ||
          row.active.start !== 4 || row.active.end !== 4 ||
          !row.source.revision || !row.active.revision ||
          (row.source.revision !== row.active.revision) !== changed ||
          days(row.source.quote) !== sourceDays || days(row.active.quote) !== activeDays ||
          days(row.draft) !== sourceDays || row.route_status !== "SUGGESTED" ||
          row.source_check !== (changed ? "changed" : "unchanged") ||
          row.verbatim !== (index === 0) || row.verbatim !== (row.draft.trim() === row.source.quote) ||
          row.submissions !== 2 || row.jobs !== 1 || row.provider_calls !== 1 ||
          row.decision !== decision(row))
        throw Error("Inconsistent recording for " + name);
    }
  }
  return byId;
}

export function controls(id) {
  for (const [period, pair] of Object.entries(mapping)) {
    if (pair.includes(id)) return [period, pair.indexOf(id) ? "rewrite" : "copy"];
  }
  return ["change", "copy"];
}

export function caseId(period, wording) {
  return mapping[period][wording === "copy" ? 0 : 1];
}

export function correction(row) {
  const [period, wording] = controls(row.id);
  if (row.decision === "refresh_source") return caseId("three", wording);
  if (row.decision === "rewrite") return caseId(period, "copy");
  return null;
}
