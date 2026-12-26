# Testing the model on a real log

An event log is the list a system keeps of what happened: which entry changed, when, and under whose login. The model makes three claims about a business, and a log can sink each one separately.

1. **The vocabulary is enough.** Everything that happens is a step writing a record, or a record arriving from outside.
2. **The map is right.** Steps run only after the records they need exist.
3. **The rules matter.** Where a rule breaks, the business really does lose something.

The third is the claim worth money. The first two only make it testable.

## What the rehearsal changed

Step 1 is done; [results here](rehearsal/README.md). The tool found the planted faults, and the rehearsal showed four things to fix before a dental log.

1. **Records must be able to be taken back.** Cancelled appointments and reversed payments are everyday events in a practice, and the model cannot say them.
2. **Records need instances.** One insurer payment can cover several procedures and one procedure can be paid in parts, so "a payment exists" is too weak. Each record has to say which others it belongs to.
3. **The vocabulary claim needs two scores.** "Has a place on this map" tests the interview. "Could be added without a new concept" tests the idea. The claim stands or falls on the second, with the same marks; the first is reported beside it.
4. **Drop needs the software enforces.** A step the system refuses to record early can't be early, so it earns the map no credit.

## Which practice

One location on Open Dental, with at least 12 months of history and **a separate login for each person**. If the front desk shares a login, the log cannot say who did a step, and the three rules about who (Returns, Independent, Able) cannot be tested. Ask this before anything else.

Open Dental keeps an audit trail whose entries carry the user, the time, the patient, the kind of action and its source, so automated actions can often be told from people. Its manual lists entries for appointments created, claims sent, procedures completed, patient payments and logged patient contacts. It also says that not every action is tracked.

By my reading, 18 of the clinic's 22 steps should leave a trace in the practice software. Four live elsewhere: bank matching, supply orders, the books and the month report. Those need a bank and accounting export, or they are left out and reported as untested.

I found no sign that the audit trail records someone merely *looking* at something. So "Dana never sees the insurer's statement" has to be tested by what Dana does next, not by whether Dana opened it.

## Patient data stays at the practice

The script goes to the log, not the log to us. It runs on the practice's own computer, drops free text, replaces patients and staff with random codes, and outputs only counts. The practice reads the output before sending it. No row of real data goes into this repository or a chat.

If rows ever have to leave, US health privacy law (HIPAA) has a category called a limited data set: names and other direct identifiers are removed, visit dates may stay, and a signed data use agreement is required. A lawyer should confirm that before it is used.

## Step 1: rehearse on a public log

The BPI Challenge 2019 log records purchasing at a Dutch paint company: 251,734 order lines and 1,595,923 events by 607 people and 20 automated users. It has what the clinic test needs (records, order, and who acted) and no patients.

Encode it from the published description, then plant known faults in a copy, such as receipts entered by the wrong person or steps moved before their inputs. The tool passes if it finds at least 95% of the planted faults. This tests the tool, not the idea: analyses of this log are public, so predictions about it are not blind.

## Step 2: freeze the map before opening the log

Interview the owner and office manager for about an hour, adapt the clinic map to their practice, and commit it. The commit is the proof that the map came before the data.

Then split 12 months in two. The first 3 months may be used to work out which log entry means which step. The last 9 months are scored once, with no changes afterwards.

## Step 3: score the three claims

The pass marks below are judgment calls, fixed now so they can't move later.

| Claim | Measure on the last 9 months | Pass | Fail |
| --- | --- | --- | --- |
| Vocabulary | Share of events, and of *kinds* of event, that need no new concept | 90% of both | under 75% of kinds |
| Map | Steps that ran before a record they need, counting only needs the software doesn't enforce | under 5%, and fewer than 99% of shuffled maps | no better than a typical shuffled map |
| Rules | Predicted breaks the owner confirms, against decoys | at least 6 more than the decoys, out of 10 each | no more than the decoys |

Results between pass and fail count as undecided. Kinds are scored as well as events because a few common entries, such as appointment edits, could carry a high total by themselves.

**Shuffled maps** keep the same steps but deal their inputs out at random. If they score as well, the map says nothing. On the six written stories the measure does discriminate: the clinic map puts 0 of 37 steps out of order, 10,000 shuffled maps put 8 out of order at the median, and 1 of them got none wrong. That shows the measure works, not that the map is true, because the stories and the map were written together.

A second rival is a map built automatically from the first 3 months. If it explains as much while allowing fewer hand-ons, writing maps by hand adds nothing to description, and the value has to come from the rules.

**Decoys** test the rules. Write 20 cards in the same style: 10 breaks the checker found, and 10 made from places where it found none. The owner marks each "yes, this costs us" or "no", with an example, without knowing which are which. A gap of 6 or more would come up by chance at most about 2% of the time. If the checker finds fewer than 10 breaks, use fewer cards and recompute the gap.

## Step 4: one prediction the owner can't talk us into

The clinic map says quotes break the Returns rule: the insurer's payment shows the quote was wrong, but the person who quoted never gets it back. So a miss should repeat. After a wrong quote for one insurer and one procedure, the next quote for the same pair should be wrong again, and the miss rate should be no lower in the last months than in the first.

The rival explanation is that insurers are simply unpredictable. Then misses would scatter, and a pair that just missed would be no likelier to miss again than any other pair. If instead the miss rate falls steadily, the information is getting back by some route the map lacks, and the map is wrong there.

Seeing a fall from 30% to 20% takes about 290 quoted, insured treatments in each half (80% chance of detecting it). First check that the software keeps the original estimate after the insurer pays; if it is overwritten, this prediction can't be tested on past data.

## What each result would mean

- **Vocabulary fails:** the set of concepts is wrong. Read the events with no place and rebuild from them.
- **Map fails, vocabulary passes:** the interview was not enough, and maps should be mined from logs instead of drawn from what people say.
- **Rules fail, the rest passes:** this is an accurate map with no advice in it. Don't build the search for better reorganizations, because it would optimize for something owners don't lose money on.
- **All pass:** the form fits one practice. A second practice with the rules unchanged tests whether that carries over. None of this shows that a reorganization works; only making the change does.

## Sources

- Open Dental: [audit trail](https://www.opendental.com/manual/audittrail.html), [tracked actions](https://opendental.com/manual/audittrailpermissions.html), [log fields](https://opendental.com/site/apisecuritylogs.html). Read through search excerpts, not in full.
- BPI Challenge 2019: [dataset](https://research.tue.nl/en/datasets/bpi-challenge-2019/), [order-line count](https://research.tue.nl/en/datasets/event-graph-of-bpi-challenge-2019/). Also through excerpts.
- Limited data sets: [45 CFR 164.514](https://www.law.cornell.edu/cfr/text/45/164.514), [University of Arizona guide on dates](https://research.arizona.edu/sites/default/files/HIPAA_data-ref_guide_Print.pdf). Also through excerpts.
