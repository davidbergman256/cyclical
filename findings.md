# Findings: can an organization be checked like a proof?

December 2026. We wrote three businesses in a form a computer can check, then tried the method on a real log of 251,734 purchase order lines. Code and full numbers are in [`formal/`](formal/README.md) and [`formal/rehearsal/`](formal/rehearsal/README.md). No dental practice has been tested.

## Verdict

**The structure of an organization can be checked by computer. Nothing here shows that checking it is worth money.** No owner has looked at a flagged problem, and no reorganization has been tried. Finding that out needs no log and little code, so it should have come before most of what was built.

## What held up

- **Nearly everything in the real log fits as steps, records and holders:** 98.8% of entries and 34 of 42 kinds of entry need no new concept. I did the labelling, and generously, so read this as "not refuted".
- **Separating the work from who does it is useful.** You can swap a person for an agent on paper and see which rules need rechecking.
- **"How would you find out this was done wrong?" is the best question in the model.** Asking it of every step turned up steps with no answer, and agents that would write their own grade.

## What didn't

- **The hand-drawn map failed.** It had a place for 15 of the 42 kinds of entry.
- **A map built automatically from three months of log beat it:** 25 links against 20, broken 0.14% of the time against 0.21%. Drawing maps by hand is not an asset.
- **The model can't say that something was cancelled, and it can't count.** Of 462 "paid before any receipt" alarms, 341 are probably closed-out cancelled invoices. With several receipts on a line, it finds 2.2% of deleted ones.
- **"Each record has one writer" does not name a person.** In the log, 36% of changes to an order were made by someone other than its creator. So "whoever holds the writing step answers" does not settle the unresolved permission question in `thinking.md`: it gives a role at best.

## What sounded better than it is

- **The Lean proofs.** They are correct, but they mostly restate the definitions: changing a name can't break a rule that never mentions names. The JavaScript checker does all the practical work. Lean has found nothing about a business that it missed.
- **The 100% scores on planted faults.** I wrote both the faults and the checker, and two of the faults are exactly what the checker looks for. They show the code works, nothing more.
- **Beating 1,999 of 2,000 shuffled maps.** Random maps are a weak opponent. The serious one, the automatic map, won. And 11 of the 20 links were never broken, probably because the software doesn't allow it.
- **"67% of reorganizations rejected."** That measures how strict the rules are, not whether the rest are any good.
- **The 10 problems found in the clinic.** The clinic is a composite and I translated it. They are examples, not findings about dentistry.
- **The comparison with math.** A Lean proof that passes is finished. An organization that passes is only not obviously broken. The checker can filter ideas; it can't supply the reward that made models better at math.
- **Novelty.** Checking workflows formally [goes back to at least 1998](https://www.scitepress.org/Papers/2013/47754/), and [an existing log standard](https://arxiv.org/pdf/2403.01982) already links one event to several records. I have not searched for earlier work on giving every step a grade.

## Directions

In the order I'd take them.

**1. Ask an owner whether the flagged problems cost money. Do this first.** Interview one for an hour, run the checker on their map, and show 10 flagged problems mixed with 10 decoys. If they confirm at least 6 more real ones than decoys, continue. If they confirm both equally, the rules give no useful advice, and directions 3 and 5 lose their reason. Weakness: an owner's opinion is not money lost, and one owner is one case. The nearest outside evidence is thin: [a 2024 survey of fraud cases](https://www.ivey.uwo.ca/media/kjljj5cy/2024-report-to-the-nations.pdf) blames missing controls for 32% of them, but it only looks at firms that had fraud.

**2. Use the grading rules on the agent rollout.** Before an agent takes a step, ask what will show it was wrong, who writes that record, and whether it gets back to the agent. This needs no log and no Lean, and fits the three stages in `thinking.md`. It is the part most likely to be useful now. It catches bad set-ups, not bad work.

**3. Build maps from logs, and ask people only for what logs lack.** Logs gave the order of work better than I did. They don't say what counts as a good result, or who should not check whom. Worth doing only if direction 1 passes. The obstacle is access: the practice-software vendor controls the log, and I have read Open Dental's documentation only in search excerpts.

**4. Add cancelling and links between records.** Any real log needs this, and dental more than purchasing, because appointments get cancelled and one insurer payment covers several procedures. Adopt the existing standard instead of inventing one. It is needed for direction 3, not for 1 or 2.

**5. Search for better reorganizations. Don't build it yet.** The checker can reject thousands of options a second, but nothing can say which survivor is better. That takes outcomes from many businesses, which is the pooling problem in `realizations.md`, and none of this work touches it.

**6. More Lean. Stop here.** It would earn its place where a mistake is hard to see by reading, such as temporary permissions passed between many agents. Nine rules on 22 steps is not that.

## What this means for Cyclical

The claimed asset is a history of outcomes pooled across businesses. This work neither supports nor weakens that claim, because it contains no outcomes. At best it is a way to describe a process and catch bad agent set-ups before outcomes arrive. That is a feature, not the company.

## How far to trust this

One company, one process, one year, and not dental. I wrote the map, the labels, the faults and the pass marks. I also remembered parts of published analyses of this log, so the predictions were not blind. What protects the numbers is that the map and predictions were committed before the log was opened, the last nine months were scored once, and separate code recounted the main figures. The cancelled-invoice, order-change and similar follow-ups came after scoring, so treat them as leads.
