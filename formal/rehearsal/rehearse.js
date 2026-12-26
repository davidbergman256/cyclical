// node rehearse.js lines.jsonl calibrate|score
const fs = require("fs"), { MAPS } = require("./map.js"), { LABEL } = require("./labels.js"), { check, runs, LOGGED, OUT } = require("./checklog.js");
const LO = Date.UTC(2018, 0, 1), MID = Date.UTC(2018, 3, 1), HI = Date.UTC(2019, 1, 1), pct = (a, b) => `${(100 * a / b).toFixed(2)}% (${a}/${b})`;
let seed = 11; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n, pick = (a) => a[rnd(a.length)];
const cal = [], test = []; let outside = 0, dropped = 0;
for (const l of fs.readFileSync(process.argv[2], "utf8").trim().split("\n")) {
  const c = JSON.parse(l), f = Math.min(...c.ev.map((e) => e[0]));
  if (!(f >= LO && f < HI)) { outside++; continue; }
  const n = c.ev.length; c.ev = c.ev.filter((e) => e[0] < HI); dropped += n - c.ev.length; (f < MID ? cal : test).push(c);
}
const set = process.argv[3] === "score" ? test : cal;
console.log(`lines: ${cal.length} calibration, ${test.length} scored later, ${outside} set aside; ${dropped} later events dropped. Scoring: ${process.argv[3]}`);

/* vocabulary */
const kinds = {}; for (const c of set) for (const e of c.ev) kinds[e[1]] = (kinds[e[1]] || 0) + 1;
const lab = (k) => (LABEL[k] || ["unlabelled"])[0], ev = Object.values(kinds).reduce((a, b) => a + b), ks = Object.keys(kinds);
const sum = (ok) => [ks.filter((k) => ok(lab(k))).reduce((a, k) => a + kinds[k], 0), ks.filter((k) => ok(lab(k))).length];
const place = sum((l) => ["step", "redo", "arrival"].includes(l)), noNew = sum((l) => !["noconcept", "unlabelled"].includes(l));
console.log(`events on the map ${pct(place[0], ev)}; kinds ${pct(place[1], ks.length)}`);
console.log(`no new concept needed: events ${pct(noNew[0], ev)}; kinds ${pct(noNew[1], ks.length)}; unlabelled: ${ks.filter((k) => !LABEL[k]).map((k) => `${k} ${kinds[k]}`).join(", ") || "none"}`);

/* order: tally, per map and step, which records were absent; any map can then be scored from the tally */
const tally = (lines) => { const t = {}; for (const c of lines) for (const r of runs(c)) { const k = `${c.cat}|${r.step}`, m = r.absent.join(); (t[k] ||= {})[m] = (t[k][m] || 0) + 1; } return t; };
const score = (t, needs) => { let n = 0, early = 0; for (const [k, h] of Object.entries(t)) for (const [m, x] of Object.entries(h)) { n += x; const a = m.split(","); if ((needs[k] || []).some((r) => a.includes(r))) early += x; } return [early, n]; };
const T = tally(set), TC = tally(cal), mine = {};
for (const [c, o] of Object.entries(MAPS)) for (const s of o.steps) mine[`${c}|${s.id}`] = s.needs.filter((r) => LOGGED.includes(r));
const real = score(T, mine), count = (m) => Object.values(m).reduce((a, x) => a + x.length, 0);
console.log(`early steps ${pct(...real)}; the map states ${count(mine)} needs`);
for (const k of Object.keys(T)) { const h = T[k], n = Object.values(h).reduce((a, b) => a + b); console.log(`   ${k.padEnd(16)} ${n} runs`, OUT[k.split("|")[0]][k.split("|")[1]] ? "" : "(not on this map)", (mine[k] || []).map((r) => `no ${r}: ${pct(Object.entries(h).filter(([m]) => m.split(",").includes(r)).reduce((a, [, x]) => a + x, 0), n)}`).join("; ")); }
const shuffled = []; for (let i = 0; i < 2000; i++) { const m = {}; for (const k in mine) { const [c, s] = k.split("|"), own = OUT[c][s].writes[0], pool = [...new Set([...LOGGED.filter((r) => OUT[c] && (MAPS[c].arrives.includes(r) || MAPS[c].steps.some((x) => x.writes[0] === r)))])].filter((r) => r !== own); m[k] = []; while (m[k].length < mine[k].length) { const r = pick(pool); if (!m[k].includes(r)) m[k].push(r); } } shuffled.push(score(T, m)[0] / real[1]); }
shuffled.sort((a, b) => a - b);
console.log(`shuffled maps: median ${(100 * shuffled[1000]).toFixed(1)}%, best ${(100 * shuffled[0]).toFixed(2)}%; as good as ours or better: ${shuffled.filter((x) => x <= real[0] / real[1]).length} of 2000`);
const mined = {}; for (const [k, h] of Object.entries(TC)) { const n = Object.values(h).reduce((a, b) => a + b), [c, s] = k.split("|"); mined[k] = LOGGED.filter((r) => r !== OUT.before[s].writes[0] && Object.entries(h).filter(([m]) => m.split(",").includes(r)).reduce((a, [, x]) => a + x, 0) <= 0.01 * n); }
console.log(`mined map: ${count(mined)} needs, early ${pct(...score(T, mined))}`, JSON.stringify(mined));

/* breaks on real lines */
const br = {}; let any = 0; for (const c of set) { const v = check(c); any += v.length > 0; for (const x of v) br[x] = (br[x] || 0) + 1; }
console.log(`lines with at least one break ${pct(any, set.length)}`); for (const [k, n] of Object.entries(br).sort((a, b) => b[1] - a[1])) console.log(`   ${k}: ${n}`);

/* planted faults: edit raw entries, then ask the checker */
const isA = (n) => (e) => e[1] === n, GR = isA("Record Goods Receipt"), IR = isA("Record Invoice Receipt"), CL = isA("Clear Invoice"), named = (e) => e[2] && e[2] !== "NONE";
const FAULTS = {
  "wrong person": ["independent invoice+receipt", (c) => { const g = c.ev.filter(GR), i = c.ev.filter(IR).filter(named); if (!g.length || !i.length) return 0; pick(g)[2] = pick(i)[2]; return 1; }],
  "early step": ["early", (c) => { const g = c.ev.filter(GR), x = c.ev.filter(CL); if (!g.length || !x.length) return 0; pick(x)[0] = Math.min(...g.map((e) => e[0])) - 6e4 * (1 + rnd(2880)); return 1; }],
  "missing receipt": ["early", (c) => { const g = c.ev.filter(GR); if (!g.length || !c.ev.some(CL)) return 0; c.ev.splice(c.ev.indexOf(pick(g)), 1); return 1; }],
  "wrong amount": ["", (c) => { const i = c.ev.filter(IR); if (!i.length) return 0; pick(i)[3] *= 1.1; return 1; }],
};
for (const [name, [rule, plant]] of Object.entries(FAULTS)) {
  let n = 0, found = 0, already = 0;
  while (n < 1000) {
    const c = pick(set), d = { ...c, ev: c.ev.map((e) => [...e]) }; if (!plant(d)) continue;
    const before = check(c), after = check(d);
    if (rule && before.some((x) => x.startsWith(rule))) { already++; continue; }
    n++; found += rule ? after.some((x) => x.startsWith(rule)) : after.length !== before.length;
  }
  console.log(`planted ${name}: found ${pct(found, n)}; ${already} lines left out because the rule was already broken`);
}
/* is the amount per entry or per line? */
let varies = 0, multi = 0; for (const c of set) { if (c.ev.length > 1) { multi++; varies += new Set(c.ev.map((e) => e[3])).size > 1; } } console.log(`lines where the amount ever changes between entries: ${pct(varies, multi)}`);
/* missing receipt, every eligible line instead of 1,000 random ones, by number of receipts */
const g = {}; for (const c of set) { const k = c.ev.filter(GR).length; if (!k || !c.ev.some(CL) || check(c).some((x) => x.startsWith("early"))) continue; const d = { ...c, ev: [...c.ev] }; d.ev.splice(d.ev.indexOf(pick(c.ev.filter(GR))), 1); const b = k === 1 ? "one receipt" : "several receipts", h = (g[b] ||= [0, 0]); h[1]++; h[0] += check(d).some((x) => x.startsWith("early")); }
for (const [b, [x, n]] of Object.entries(g)) console.log(`missing receipt, all lines with ${b}: found ${pct(x, n)}`);
