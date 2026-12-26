// The purchasing process of the BPI Challenge 2019 company, written from the published description only
// (https://doi.org/10.4121/uuid:d06aff4b-79f0-45e6-8ec8-e19730c248f1), before the log was opened.
// Same form as orgs.js. The description has four flows with different matching rules, so there are four small maps.
// The description names no roles, so every step gets its own placeholder holder; who-rules are checked on real user codes.
// step: [id, name, holder, needs, sees, writes, grade, demand, chases, how the grade works]
const records = { need: "Something is needed", order: "Order line", goods: "Goods arrive", receipt: "Goods receipt", vinvoice: "Vendor’s invoice", invoice: "Invoice entry", release: "Block removed", payment: "Invoice cleared" };
const S = {
  create: (grade) => ["create", "Create the order line", "p1", ["need"], [], ["order"], grade, "", [], "what arrives, or is billed, matches the order"],
  receive: (grade) => ["receive", "Record the goods receipt", "p2", ["order", "goods"], [], ["receipt"], grade, "", [], "the invoice agrees with what was received"],
  enter: (needs, grade) => ["enter", "Record the invoice", "p3", needs, [], ["invoice"], grade, "", [], "the receipt or order agrees with the invoice"],
  release: () => ["release", "Remove the payment block", "p4", ["invoice", "receipt"], [], ["release"], null, "", [], "nothing in the description checks it"],
  clear: (needs, sees) => ["clear", "Clear the invoice", "p5", needs, sees, ["payment"], null, "", [], "nothing in the description checks it"],
};
const F = ["id", "name", "who", "needs", "sees", "writes", "grade", "demand", "chases", "how"];
const flow = (name, steps, billed = true) => ({
  name, records, steps: steps.map((a) => Object.fromEntries(F.map((k, i) => [k, a[i]]))), agents: [], software: [], can: {}, holders: { p1: "Ordering", p2: "Receiving", p3: "Invoice entry", p4: "Unblocking", p5: "Clearing" },
  arrives: ["need", "goods", ...(billed ? ["vinvoice"] : [])], leaves: ["order", ...(billed ? ["payment"] : ["receipt"])], waits: [],
});
const MAPS = {
  after: flow("3-way, invoice after receipt", [S.create("receipt"), S.receive("invoice"), S.enter(["order", "vinvoice", "receipt"], "receipt"), S.clear(["order", "invoice", "receipt"], [])]),
  before: flow("3-way, invoice before receipt", [S.create("receipt"), S.receive("invoice"), S.enter(["order", "vinvoice"], "receipt"), S.release(), S.clear(["order", "invoice", "receipt"], ["release"])]),
  twoway: flow("2-way, no receipt", [S.create("invoice"), S.enter(["order", "vinvoice"], "order"), S.clear(["order", "invoice"], [])]),
  consign: flow("Consignment, no invoice", [S.create("receipt"), S.receive(null)], false),
};
module.exports = { MAPS, records };
