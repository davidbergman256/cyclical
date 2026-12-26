// Checks one order line of the log against its map. Knows nothing about planted faults.
const { MAPS } = require("./map.js"), { LABEL, DATE_ONLY } = require("./labels.js");
const LOGGED = ["order", "receipt", "vinvoice", "invoice", "release", "payment"];
const day = (t) => Math.floor((t + (t >= Date.UTC(2018, 2, 25, 1) && t < Date.UTC(2018, 9, 28, 1) ? 2 : 1) * 36e5) / 864e5); // Dutch calendar day
const OUT = Object.fromEntries(Object.entries(MAPS).map(([c, o]) => [c, Object.fromEntries(o.steps.map((s) => [s.id, s]))]));
// For every step that ran: which logged records did not exist yet?
function runs(line) {
  const first = {}, steps = [];
  for (const [t, action] of line.ev) {
    const [label, x] = LABEL[action] || []; let r = null;
    if (label === "step") { steps.push([t, x]); r = OUT.before[x].writes[0]; } else if (label === "arrival" && x !== "need") r = x;
    if (r && !(first[r] <= t)) first[r] = t;
  }
  return steps.map(([t, step]) => ({ step, absent: LOGGED.filter((r) => !(first[r] <= t) && !(DATE_ONLY.has(r) && day(first[r]) <= day(t))) }));
}
function check(line) {
  const map = OUT[line.cat], v = new Set();
  for (const { step, absent } of runs(line)) if (!map[step]) v.add(`offmap ${step}`); else for (const r of map[step].needs) if (absent.includes(r)) v.add(`early ${step} ${r}`);
  const by = {}; // who wrote each record on this line
  for (const [, action, user] of line.ev) { const [label, x] = LABEL[action] || []; if (label === "step" && user && user !== "NONE") (by[OUT.before[x].writes[0]] ||= new Set()).add(user); }
  for (const s of Object.values(map)) if (s.grade) for (const u of by[s.writes[0]] || []) if (by[s.grade]?.has(u)) v.add(`independent ${[s.writes[0], s.grade].sort().join("+")} ${u.startsWith("batch") ? "software" : "person"}`);
  return [...v];
}
module.exports = { check, runs, LOGGED, OUT, day };
