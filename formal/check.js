// The checker: the same nine rules as Org.lean, but it says where each one breaks.
(function (root) {
  const RULES = [
    ["start", "Every step can start"], ["owed", "Everything owed to the outside gets made"], ["used", "Nothing is written for nobody"], ["writer", "Every record has one writer"],
    ["graded", "Every step has a grade"], ["chased", "Someone notices a missing reply"],
    ["returns", "The grade reaches whoever did the work"], ["independent", "Nobody writes their own grade"], ["able", "The holder can do the step"]
  ];
  // party(holder) lets two holders count as one, e.g. two agents running on the same model
  function check(o, party = (w) => w) {
    const v = [], S = o.steps, add = (rule, step, rec, by) => v.push({ rule, step: step && step.id, rec, by: by && by.id });
    const have = new Set(o.arrives);
    for (let again = true; again;) {
      again = false;
      for (const s of S) if (s.needs.every((r) => have.has(r))) for (const r of s.writes) if (!have.has(r)) { have.add(r); again = true; }
    }
    const writes = [...o.arrives, ...S.flatMap((s) => s.writes)];
    for (const s of S) for (const r of s.needs) if (!have.has(r)) add("start", s, r);
    for (const r of o.leaves) if (!have.has(r)) add("owed", S.find((s) => s.writes.includes(r)), r);
    for (const s of S) for (const r of s.writes) if (!o.leaves.includes(r) && !S.some((t) => t.needs.includes(r) || t.sees.includes(r) || t.grade === r)) add("used", s, r);
    for (const r of new Set(writes)) if (writes.filter((x) => x === r).length > 1) add("writer", S.filter((s) => s.writes.includes(r)).pop(), r);
    for (const s of S) if (!s.grade || !writes.includes(s.grade)) add("graded", s, s.grade);
    for (const [sent, reply] of o.waits) if (!S.some((s) => s.chases.includes(reply))) add("chased", S.find((s) => s.writes.includes(sent)), reply);
    for (const s of S) if (s.grade) {
      if (!S.some((t) => party(t.who) === party(s.who) && [t.needs, t.sees, t.writes].some((l) => l.includes(s.grade)))) add("returns", s, s.grade);
      const by = S.find((t) => t.writes.includes(s.grade) && party(t.who) === party(s.who));
      if (by) add("independent", s, s.grade, by);
    }
    for (const s of S) if (s.demand && !(o.can[s.who] || []).includes(s.demand)) add("able", s);
    return v;
  }
  const copy = (o) => ({ ...o, steps: o.steps.map((s) => ({ ...s, needs: [...s.needs], sees: [...s.sees], writes: [...s.writes], chases: [...s.chases] })) });
  const staff = (o, m) => { const c = copy(o); for (const s of c.steps) if (m[s.id]) s.who = m[s.id]; return c; };
  // The smallest edit that repairs one violation, with a sentence saying what it does. Returns null where a person has to decide.
  function fix(o, v, party = (w) => w) {
    const c = copy(o), s = c.steps.find((x) => x.id === v.step), R = (r) => c.records[r].toLowerCase().replace(/^x-/, "X-"), H = (w) => c.holders[w];
    if (v.rule === "returns") { s.sees.push(v.rec); return { org: c, say: `Send the ${R(v.rec)} to: ${H(s.who)}` }; }
    if (v.rule === "chased") { s.chases.push(v.rec); s.sees.push(v.rec); return { org: c, say: `Put a deadline on the ${R(v.rec)}` }; }
    if (v.rule === "graded" && c.outside[s.id]) {
      const [id, label] = c.outside[s.id]; c.records = { ...c.records, [id]: label };
      if (!c.arrives.includes(id)) c.arrives = [...c.arrives, id];
      s.grade = id; s.sees.push(id); return { org: c, say: `Start recording: ${R(id)}` };
    }
    if (v.rule === "independent" && c.outside[s.id]) {
      s.grade = c.outside[s.id][0]; if (!s.sees.includes(s.grade)) s.sees.push(s.grade);
      return { org: c, say: `Grade it by the ${R(s.grade)} instead` };
    }
    if (v.rule === "independent" || v.rule === "able") {
      const t = c.steps.find((x) => x.id === (v.by || v.step)), was = t.who;
      const cost = (w) => { t.who = w; return check(c, party).filter((x) => x.rule === "independent" || x.rule === "able").length; };
      const best = Object.keys(c.holders).filter((w) => party(w) !== party(was) && c.steps.some((x) => x.who === w)).map((w) => [cost(w) - t.needs.filter((r) => c.steps.some((x) => x !== t && x.who === w && x.needs.includes(r))).length / 100, w]).sort((a, b) => a[0] - b[0])[0]; // ties go to whoever already reads what the step needs
      if (!best) return null;
      t.who = best[1]; return { org: c, say: `Hand “${t.name}” to: ${H(best[1])}` };
    }
    return null;
  }
  function repair(o, party) { const log = []; for (let v; (v = check(o, party)[0]);) { const f = fix(o, v, party); if (!f || log.length > 60) return { org: o, log, stuck: v }; o = f.org; log.push(f.say); } return { org: o, log }; }
  root.fix = fix; root.repair = repair; root.RULES = RULES; root.check = check; root.copyOrg = copy; root.staff = staff;
})(typeof window === "undefined" ? module.exports : window);
