// 1. The page's checker and Lean must agree on random organizations.  2. Replay the clinic's six stories.
// 3. Try every small reorganization.  Run: node test.js [path to lean] (step 1 is skipped without Lean).
const { ORGS } = require("./orgs.js"), { check, copyOrg, staff, repair, RULES } = require("./check.js");
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n, pick = (a) => a[rnd(a.length)];
const N = Object.fromEntries(RULES.map(([k], i) => [k, i]));

/* 1 */
if (process.argv[2]) {
  const cases = [];
  for (let i = 0; i < 1500; i++) {
    let o = copyOrg(pick(Object.values(ORGS))); if (rnd(2)) o = repair(o).org;
    const recs = Object.keys(o.records), who = Object.keys(o.holders);
    for (let k = rnd(4); k > 0; k--) { const s = pick(o.steps);
      [() => { s.who = pick(who); }, () => { o.steps = o.steps.filter((x) => x !== s); }, () => { s.sees = s.sees.filter(() => rnd(2)); }, () => s.needs.push(pick(recs)), () => s.writes.push(pick(recs)), () => { s.grade = pick([null, ...recs]); }, () => { s.chases = []; }, () => { o.leaves = o.leaves.filter(() => rnd(5)); }][rnd(8)](); }
    cases.push(o);
  }
  const D = { "": "none", hands: "hands", licence: "licence", owner: "owner" };
  const lean = cases.map((o) => { const R = Object.keys(o.records), W = Object.keys(o.holders), l = (a) => `[${a.map((r) => R.indexOf(r)).join(",")}]`;
    return `#eval v { arrives := ${l(o.arrives)}, leaves := ${l(o.leaves)}, waits := [${o.waits.map(([a, b]) => `(${R.indexOf(a)},${R.indexOf(b)})`).join(",")}], can := fun w d => d == .none || [${Object.entries(o.can).flatMap(([w, d]) => d.map((x) => `(${W.indexOf(w)},Demand.${x})`)).join(",")}].contains (w,d), steps := [${o.steps.map((s) => `⟨"",${W.indexOf(s.who)},${l(s.needs)},${l(s.sees)},${l(s.writes)},${s.grade ? `some ${R.indexOf(s.grade)}` : "none"},.${D[s.demand]},${l(s.chases)}⟩`).join(",")}] }`; }).join("\n");
  const f = path.join(os.tmpdir(), "agree.lean");
  fs.writeFileSync(f, `import Org\nopen Org\ninstance : BEq Demand := ⟨fun a b => decide (a = b)⟩\ndef v (o : Org Nat Nat) : String := String.join ([decide (CanStart o), decide (Owed o), decide (Used o), decide (OneWriter o), decide (Graded o), decide (Chased o), decide (Returns o), decide (Independent o), decide (Able o)].map (fun b => if b then "1" else "0"))\n${lean}\n`);
  const got = cp.execFileSync(process.argv[2], [f], { encoding: "utf8", maxBuffer: 1e8 }).trim().split("\n").map((s) => s.replace(/"/g, ""));
  const want = cases.map((o) => { const b = Array(9).fill("1"); check(o).forEach((x) => (b[N[x.rule]] = "0")); return b.join(""); });
  const bad = want.filter((w, i) => w !== got[i]).length;
  console.log(`agreement: ${want.length - bad} of ${want.length} random organizations; each rule broken in`, RULES.map(([k], i) => `${k} ${want.filter((w) => w[i] === "0").length}`).join(", "));
  if (bad || got.length !== want.length) process.exit(1);
}

/* 2: the 69 handoffs of the flow map. A step id, or >record when the handoff is something arriving from outside, or "" when the model has no place for it. */
const FLOW = { calls: ">request", booking: "book", formLink: "book", confirm: "remind", confirmReply: ">request", sync: "book", recallList: "recall", recallText: "recall", outbound: "recall", cancel: ">request", asapList: "book", asapOffer: "book", asapReply: ">request", checkin: "checkin", frontBilling: "checkin", checkoutPost: "book", huddle: "",
  forms: ">history", xrayAsst: "xray", xrayHyg: "xray", imgDentist: "exam", imgBilling: "claims", hygPatient: "clean", perio: "clean", hygBrief: "clean", exam: "exam", dictate: "exam", notes: "note", dentNotes: "exam", referral: "refer", specReport: ">report", scanDocs: ">report", labSend: "lab", labQ: "lab", labDeliver: ">crown", labLog: "lab", planQueue: "quote",
  verify: "coverage", benefits: "coverage", estimate: "quote", tcPost: "quote", tcFollow: "followup", collect: ">deposit", claimQueue: "claims", claims: "claims", chReport: "claims", chForward: "claims", era: ">eob", eft: ">deposit", posting: "post", statements: "bill", billingQ: "", followup: "unpaid", bankFeed: ">deposit", reportsDaily: "month", reportsMonth: "month",
  supplyOrder: "order", supplyInvoice: ">delivery", labStatement: ">delivery", bills: "books", omAcct: "books", acctPayroll: ">close", acctPL: ">close", review: "month", decide: "fees", settings: "fees", reviewReq: "", reviewPost: "", googleRead: "" };
const CASES = {
  "Maria’s toothache": "calls booking formLink verify benefits forms sync checkin xrayAsst imgDentist exam dictate notes planQueue estimate referral collect checkoutPost claimQueue claims specReport scanDocs",
  "Maria’s crown (continues)": "confirm confirmReply sync exam xrayAsst labSend labLog labQ labDeliver outbound exam notes collect checkoutPost claimQueue imgBilling claims chReport chForward era eft posting labStatement statements billingQ collect bills",
  "Tom’s cleaning": "recallList recallText outbound booking confirm confirmReply checkin xrayHyg hygPatient perio imgDentist hygBrief dentNotes checkoutPost claimQueue claims reviewReq reviewPost tcFollow",
  "A refilled gap": "cancel booking asapList asapOffer asapReply booking checkin",
  "A denied crown": "era posting imgBilling followup followup era eft posting",
  "Month-end": "bankFeed bills reportsMonth omAcct review decide settings acctPL" };
{
  const o = ORGS.clinic, step = (id) => o.steps.find((s) => s.id === id);
  let events = 0, placed = 0, early = [];
  let seen;
  for (const [name, list] of Object.entries(CASES)) {
    if (!name.includes("continues")) seen = new Set(o.arrives);
    const fired = new Set();
    for (const f of list.split(" ")) {
      events++; const m = FLOW[f]; if (m === undefined) throw Error(f); if (!m) continue; placed++;
      if (m[0] === ">") continue;
      const s = step(m); if (fired.has(m)) continue; fired.add(m);
      // inputs written later in the same story mean the story did the work in another order than the model allows
      const later = s.needs.filter((r) => !seen.has(r) && list.split(" ").some((g) => { const t = step(FLOW[g]); return t && t.writes.includes(r); }));
      if (later.length) early.push(`${name}: “${s.name}” ran before ${later.map((r) => o.records[r]).join(", ")}`);
      s.writes.forEach((r) => seen.add(r));
    }
  }
  const fl = Object.keys(FLOW);
  console.log(`replay: ${placed} of ${events} events in six stories have a place in the model; ${fl.filter((f) => FLOW[f]).length} of ${fl.length} handoffs`, "\n  no place:", fl.filter((f) => !FLOW[f]).join(", "), "\n  out of order:", early.length ? early.join("; ") : "none");
  // how much freedom the model leaves: of all (step, next step) pairs, how many can follow from one record
  const pairs = o.steps.flatMap((a) => o.steps.filter((b) => a.writes.some((r) => b.needs.includes(r))));
  console.log(`  direct hand-ons the model allows: ${pairs.length} of ${o.steps.length * (o.steps.length - 1)} possible`);
}

/* 3 */
for (const base of [ORGS.clinic, ORGS.roaster, ORGS.studio]) {
  const o = repair(base).org, who = [...new Set([...o.steps.map((s) => s.who), ...o.agents])];
  const moves = [];
  for (const s of o.steps) { for (const w of who) if (w !== s.who) moves.push(["handoff", (c) => { c.steps.find((x) => x.id === s.id).who = w; }]); moves.push(["deletion", (c) => { c.steps = c.steps.filter((x) => x.id !== s.id); }]); }
  for (const a of who) for (const b of who) if (a !== b && !o.agents.includes(a)) moves.push(["merger", (c) => { c.steps.forEach((x) => { if (x.who === a) x.who = b; }); }]);
  const run = (ms) => { const c = copyOrg(o); ms.forEach((m) => m[1](c)); return check(c); };
  const t0 = performance.now(), tally = {}; let n = 0, ok = 0;
  for (const m of moves) { const good = !run([m]).length, k = (tally[m[0]] ||= [0, 0]); k[0]++; k[1] += good; }
  for (let i = 0; i < moves.length; i++) for (let j = i + 1; j < moves.length; j++) { n++; ok += !run([moves[i], moves[j]]).length; }
  const ms = performance.now() - t0;
  console.log(`${o.name}: single changes`, Object.entries(tally).map(([k, [a, b]]) => `${k} ${b}/${a} sound`).join(", "), `| pairs ${ok}/${n} sound (${(100 * (1 - ok / n)).toFixed(0)}% rejected) | ${((n + moves.length) / ms * 1000).toFixed(0)} checks a second`);
}
