// Turns the 700 MB log into a compact list of order lines: node read.js BPI_Challenge_2019.xes lines.jsonl
// Each output line: {id, cat, company, doc, ev: [[time in ms, action, user, amount], ...]} in the order of the file.
const fs = require("fs");
const CAT = (s) => (/after GR/.test(s) ? "after" : /before GR/.test(s) ? "before" : /^2-way/.test(s) ? "twoway" : /onsignment/.test(s) ? "consign" : "?" + s);
const un = (s) => s.replace(/&(quot|apos|lt|gt|amp|#(\d+));/g, (_, k, n) => (n ? String.fromCharCode(n) : { quot: '"', apos: "'", lt: "<", gt: ">", amp: "&" }[k]));
async function* tags(file) { let rest = ""; for await (const d of fs.createReadStream(file, { encoding: "utf8", highWaterMark: 1 << 22 })) { const p = (rest + d).split(">"); rest = p.pop(); for (const s of p) yield s + ">"; } }
(async () => {
  const out = fs.createWriteStream(process.argv[3]);
  let line = null, ev = null, lines = 0, events = 0;
  for await (const s of tags(process.argv[2])) { // the file has no line breaks, so go tag by tag
    if (s.includes("<trace>")) line = { a: {}, ev: [] };
    else if (s.includes("<event>")) ev = {};
    else if (s.includes("</event>")) { line.ev.push([Date.parse(ev["time:timestamp"]), ev["concept:name"], ev["org:resource"] ?? ev.User ?? "", +ev["Cumulative net worth (EUR)"]]); ev = null; events++; }
    else if (s.includes("</trace>")) {
      const a = line.a; lines++;
      if (!out.write(JSON.stringify({ id: a["concept:name"], cat: CAT(a["Item Category"] || ""), company: a.Company, doc: a["Purchasing Document"], ev: line.ev }) + "\n")) await new Promise((r) => out.once("drain", r));
      line = null;
    } else if (line) { const m = s.match(/key="([^"]*)" value="([^"]*)"/); if (m) (ev || line.a)[un(m[1])] = un(m[2]); }
  }
  out.end(); console.log(`${lines} order lines, ${events} events`);
})();
