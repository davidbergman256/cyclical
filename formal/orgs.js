// The three businesses from the flow maps, rewritten as records, steps and holders.
// This file is the single source: the page, the Lean files and the tests are all built from it.
// step: [id, name, holder, needs, sees, writes, grade, demand, chases, how the grade works]
(function (root) {
  const clinic = {
    id: "clinic", name: "Dental clinic", people: 9,
    holders: { front: "Front desk", tc: "Treatment coordinator", dentist: "Dentist", hyg: "Hygienists", asst: "Assistants", billing: "Billing", om: "Office manager", app: "Software",
      comms: "Comms agent", rev: "Revenue agent", scribe: "Scribe agent", ops: "Ops agent" },
    agents: ["comms", "rev", "scribe", "ops"], software: ["app"],
    can: { dentist: ["hands", "licence", "owner"], hyg: ["hands"], asst: ["hands"], front: ["hands"], tc: ["hands"], billing: ["hands"], om: ["hands"] },
    records: { request: "Patient’s request", appt: "Appointment", visit: "Show-up", reminder: "Reminder", coverage: "Coverage record", checkin: "Check-in and card", images: "X-rays and scans", history: "Health history", gums: "Gum chart", findings: "Exam findings", note: "Note and codes", plan: "Quote", nudge: "Follow-up", recall: "Cleaning recall", referral: "Referral", report: "Specialist’s report", labcase: "Lab order", crown: "Finished crown", claim: "Claim", eob: "Insurer’s payment statement", appeal: "Appeal", ledger: "Posted payments", deposit: "Bank deposit", match: "Bank match", bill: "Bill", order: "Supply order", delivery: "Delivery and invoice", books: "Books", close: "Accountant’s close", month: "Month report", fees: "Fees and settings" },
    arrives: ["request", "visit", "history", "report", "crown", "eob", "deposit", "delivery", "close"],
    leaves: ["reminder", "nudge", "recall", "referral", "labcase", "claim", "appeal", "bill", "order", "books"],
    waits: [["referral", "report"], ["labcase", "crown"], ["claim", "eob"], ["bill", "deposit"], ["order", "delivery"]],
    steps: [
      ["book", "Book the visit", "front", ["request"], ["visit"], ["appt"], "visit", "", [], "the patient shows up, and the slot was the right length"],
      ["remind", "Remind the patient", "app", ["appt"], [], ["reminder"], "visit", "", [], "the patient shows up"],
      ["coverage", "Check coverage", "billing", ["appt"], ["checkin"], ["coverage"], "eob", "", [], "the insurer pays what the record said it would"],
      ["checkin", "Check the patient in", "front", ["appt", "visit"], [], ["checkin"], "eob", "", [], "an outdated card surfaces as a denied claim"],
      ["xray", "Take X-rays and scans", "asst", ["checkin"], [], ["images"], "findings", "hands", [], "the dentist can read them"],
      ["clean", "Clean and chart gums", "hyg", ["checkin"], ["images"], ["gums"], "findings", "hands", [], "the dentist’s exam agrees with the chart"],
      ["exam", "Examine and treat", "dentist", ["checkin", "images"], ["history", "gums", "report", "crown"], ["findings"], null, "licence", [], "nothing: what drilling reveals is rarely written down"],
      ["note", "Write note and codes", "asst", ["findings"], [], ["note"], "eob", "", [], "a wrong tooth or code comes back as a denial"],
      ["quote", "Quote the patient", "tc", ["note", "coverage", "fees"], [], ["plan"], "eob", "", [], "the insurer pays the share that was quoted"],
      ["followup", "Chase unbooked treatment", "tc", ["plan"], ["appt"], ["nudge"], "appt", "", [], "the treatment gets booked"],
      ["recall", "Recall for cleanings", "front", ["note"], ["appt"], ["recall"], "visit", "", [], "the patient comes in"],
      ["refer", "Refer to a specialist", "dentist", ["findings", "images"], [], ["referral"], "report", "licence", [], "a report comes back"],
      ["lab", "Order from the lab", "asst", ["findings", "images"], ["crown"], ["labcase"], "crown", "", ["crown"], "the crown fits"],
      ["claims", "Send the claim", "billing", ["note", "images", "coverage"], ["checkin"], ["claim"], "eob", "", [], "paid, or denied with a reason code"],
      ["unpaid", "Chase and appeal claims", "billing", ["claim"], ["eob", "images"], ["appeal"], "eob", "", ["eob"], "overturned or not"],
      ["post", "Post insurer payments", "billing", ["eob"], [], ["ledger"], "match", "", [], "postings add up to the bank deposit"],
      ["match", "Match postings to the bank", "billing", ["ledger", "deposit"], [], ["match"], "deposit", "", [], "the bank’s own figure"],
      ["bill", "Bill the patient", "app", ["ledger"], [], ["bill"], "deposit", "", ["deposit"], "the patient pays"],
      ["order", "Order supplies", "asst", ["note"], [], ["order"], "delivery", "", [], "the right things arrive at the right price"],
      ["books", "Keep the books", "om", ["deposit"], ["delivery", "crown"], ["books"], "close", "", ["delivery"], "the accountant’s corrections"],
      ["month", "Write the month report", "om", ["ledger", "books", "match"], ["close"], ["month"], "close", "", [], "the accountant’s figures"],
      ["fees", "Set fees and policy", "dentist", ["month"], [], ["fees"], "month", "owner", [], "next month’s report"]
    ],
    // grades the outside world could supply where the inside has none, or grades itself
    outside: { exam: ["redo", "Treated tooth that comes back"], followup: ["visit", "Show-up"] },
    // staffing after the 48-month rollout in "Dental Agent Rollout"
    rollout: { book: "comms", remind: "comms", recall: "comms", followup: "comms", bill: "comms", coverage: "rev", quote: "rev", claims: "rev", unpaid: "rev", post: "rev", match: "rev", note: "scribe", lab: "ops", order: "ops", books: "ops", month: "ops" }
  };

  const roaster = {
    id: "roaster", name: "Coffee roaster", people: 7,
    holders: { wholesale: "Wholesale", owner: "Owner", roaster: "Roaster", pack: "Packers", ecom: "Online store", ops: "Ops and books", agent: "Agent" },
    agents: ["agent"], software: [],
    can: { owner: ["hands", "owner"], roaster: ["hands"], pack: ["hands"], wholesale: ["hands"], ecom: ["hands"], ops: ["hands"] },
    records: { text: "Café’s text", slip: "Signed delivery slip", cafeorder: "Café order", weborder: "Web orders", stock: "Stock count", plan: "Roast plan", batch: "Batch and curve", cup: "Tasting score", packed: "Packed boxes", complaint: "Complaint", reply: "Reply", invoice: "Café invoice", cafepay: "Café payment", overdue: "Overdue list", offer: "Importer’s offers", contract: "Green contract", green: "Green coffee lands", page: "Product page and email", books: "Books", close: "Accountant’s close", price: "Prices" },
    arrives: ["text", "slip", "weborder", "complaint", "cafepay", "offer", "green", "close"],
    leaves: ["packed", "reply", "invoice", "contract", "page", "books"],
    waits: [["invoice", "cafepay"], ["contract", "green"]],
    steps: [
      ["intake", "Take café orders", "wholesale", ["text"], ["slip", "overdue"], ["cafeorder"], "slip", "", [], "the café signs for the right coffee"],
      ["plan", "Plan the roast day", "owner", ["weborder", "cafeorder", "stock"], [], ["plan"], "packed", "", [], "every order can be packed, nothing left over"],
      ["roast", "Roast", "roaster", ["plan"], [], ["batch"], "cup", "hands", [], "the next morning’s tasting score"],
      ["taste", "Taste every batch", "owner", ["batch"], [], ["cup"], null, "hands", [], "nothing: the owner’s palate is the reference"],
      ["pack", "Pack and ship", "pack", ["batch", "cup", "weborder", "cafeorder"], [], ["packed"], "complaint", "hands", [], "a wrong bag comes back as a complaint"],
      ["care", "Answer customers", "ecom", ["complaint"], [], ["reply"], "complaint", "", [], "the customer doesn’t write again"],
      ["invoice", "Invoice cafés", "wholesale", ["cafeorder", "price"], [], ["invoice"], "overdue", "", [], "it isn’t on the overdue list"],
      ["late", "Chase late cafés", "ops", ["invoice"], ["cafepay"], ["overdue"], "cafepay", "", ["cafepay"], "the money arrives"],
      ["buy", "Buy green coffee", "owner", ["offer", "stock"], [], ["contract"], "stock", "owner", [], "months later it ran out, or sat"],
      ["count", "Receive and count stock", "ops", ["green"], ["batch"], ["stock"], "batch", "", ["green"], "green bought minus green roasted equals the count"],
      ["page", "Write pages and emails", "ecom", ["cup", "price"], ["weborder"], ["page"], "weborder", "", [], "people buy"],
      ["books", "Keep the books", "ops", ["cafepay"], ["green"], ["books"], "close", "", [], "the accountant’s corrections"],
      ["price", "Set prices", "owner", ["close", "stock"], ["weborder"], ["price"], "weborder", "owner", [], "sales after the change"]
    ],
    outside: { taste: ["blind", "Outside taster’s blind score"] }
  };

  const studio = {
    id: "studio", name: "Architecture studio", people: 8,
    holders: { mp: "Managing principal", dp: "Design principal", pa: "Project architect", tech: "Technical lead", des: "Designers", om: "Office manager", agent: "Agent" },
    agents: ["agent"], software: [],
    can: { mp: ["hands", "licence", "owner"], dp: ["hands", "licence", "owner"], pa: ["hands", "licence"], tech: ["hands"], des: ["hands"], om: ["hands"] },
    records: { inquiry: "Client’s inquiry", signed: "Signed contract", proposal: "Fee proposal", code: "Code notes", design: "Design", eng: "Engineers’ drawings", drawings: "Drawing set", clash: "Clash list", stamped: "Stamped set", comments: "City’s comments", response: "Reply to the city", rfi: "Contractor’s questions and extras", answer: "Answers", payapp: "Contractor’s pay claim", cert: "Payment certificate", correct: "Client’s corrections", log: "Decision log", hours: "Hours logged", invoice: "Invoice", clientpay: "Client’s payment", books: "Books", close: "Accountant’s close" },
    arrives: ["inquiry", "signed", "eng", "comments", "rfi", "payapp", "correct", "clientpay", "close"],
    leaves: ["proposal", "stamped", "response", "answer", "cert", "log", "invoice", "books"],
    waits: [["proposal", "signed"], ["stamped", "comments"], ["invoice", "clientpay"]],
    steps: [
      ["fee", "Set the fee", "mp", ["inquiry"], ["hours", "signed"], ["proposal"], "hours", "owner", ["signed"], "the hours actually spent, one to three years later"],
      ["code", "Research the code", "tech", ["signed"], ["comments"], ["code"], "comments", "", [], "every city comment marks a miss"],
      ["design", "Design", "dp", ["signed"], ["eng"], ["design"], null, "licence", [], "nothing: no score exists for taste"],
      ["draw", "Draw the set", "tech", ["design", "code", "eng"], ["clash"], ["drawings"], "rfi", "", [], "each gap comes back as a question or a change order"],
      ["clash", "Check for clashes", "pa", ["drawings", "eng"], ["rfi"], ["clash"], "rfi", "", [], "a missed clash comes back as a question"],
      ["stamp", "Review and stamp", "dp", ["drawings", "clash"], [], ["stamped"], "comments", "licence", [], "the city’s comments"],
      ["reply", "Answer the city", "pa", ["comments", "code"], [], ["response"], "comments", "", [], "the city accepts, or comments again"],
      ["answer", "Answer the contractor", "pa", ["rfi", "drawings"], ["eng"], ["answer"], "rfi", "", [], "no follow-up question, no extra cost"],
      ["certify", "Certify payments", "pa", ["payapp"], ["drawings"], ["cert"], "payapp", "licence", [], "next month’s site visit"],
      ["log", "Log decisions", "pa", ["design"], ["correct", "rfi"], ["log"], "correct", "", [], "attendees correct it within days"],
      ["hours", "Log hours", "des", ["design"], [], ["hours"], null, "", [], "nothing: the weekly total can be checked, not which project the hours went to"],
      ["invoice", "Invoice the client", "om", ["signed", "hours"], ["clientpay"], ["invoice"], "clientpay", "", [], "the client pays"],
      ["books", "Keep the books", "om", ["clientpay"], [], ["books"], "close", "", ["clientpay"], "the accountant’s corrections"]
    ],
    outside: { design: ["refers", "Client who refers a friend"], hours: ["activity", "File activity by project"] }
  };

  const F = ["id", "name", "who", "needs", "sees", "writes", "grade", "demand", "chases", "how"];
  for (const o of [clinic, roaster, studio]) o.steps = o.steps.map((a) => Object.fromEntries(F.map((k, i) => [k, a[i]])));
  root.ORGS = { clinic, roaster, studio };
})(typeof window === "undefined" ? module.exports : window);
