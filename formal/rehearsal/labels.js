// What each kind of log entry means, decided on order lines that started January to March 2018.
// [label, step or record it stands for]. Only "step" and "arrival" have a place on the map.
const L = { step: {
  "Create Purchase Order Item": "create", "Record Goods Receipt": "receive", "Record Invoice Receipt": "enter", "Clear Invoice": "clear", "Remove Payment Block": "release" },
  redo: { // the same step rewriting its own record
    "Change Quantity": "create", "Change Price": "create", "Change Delivery Indicator": "create", "Change Storage Location": "create", "Change Currency": "create", "Change payment term": "create", "Change Final Invoice Indicator": "create", "Record Subsequent Invoice": "enter" },
  arrival: { "Vendor creates invoice": "vinvoice", "Create Purchase Requisition Item": "need" },
  missing: { // could be added as a step or an incoming record without any new concept
    "Record Service Entry Sheet": "confirm the service", "Receive Order Confirmation": "vendor confirms", "Update Order Confirmation": "vendor confirms", "Vendor creates debit memo": "vendor asks for money back",
    "Change Approval for Purchase Order": "approve", "Release Purchase Order": "approve", "Block Purchase Order Item": "hold the order", "Set Payment Block": "hold the payment",
    "SRM: Created": "request", "SRM: Complete": "request", "SRM: Awaiting Approval": "approve", "SRM: Document Completed": "approve", "SRM: Ordered": "pass on", "SRM: In Transfer to Execution Syst.": "pass on", "SRM: Change was Transmitted": "pass on", "SRM: Transfer Failed (E.Sys.)": "pass on", "SRM: Transaction Completed": "pass on", "SRM: Incomplete": "request", "SRM: Held": "request" },
  noconcept: { // takes a record back, which the model cannot say
    "Cancel Invoice Receipt": "invoice", "Cancel Goods Receipt": "receipt", "Cancel Subsequent Invoice": "invoice", "Delete Purchase Order Item": "order", "Reactivate Purchase Order Item": "order", "SRM: Deleted": "request" } };
const LABEL = {};
for (const [label, m] of Object.entries(L)) for (const [k, v] of Object.entries(m)) LABEL[k] = [label, v];
module.exports = { LABEL, DATE_ONLY: new Set(["vinvoice"]) }; // vendor invoices are stamped 23:59, so they are compared by day
