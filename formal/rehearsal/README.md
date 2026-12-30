# Rehearsal on a public purchasing log

Step 1 of [the test plan](../log-test.md): try the method on the BPI Challenge 2019 log before asking a dental practice for anything. The log covers 251,734 order lines at a Dutch paint company.

## Results

Scored once on 184,461 order lines (1,145,551 entries) that started April to December 2018. The map and predictions were committed before the log was opened (`7840658`), the labels and scoring script before scoring (`f7c23d8`). `verify.py` recounts the main numbers from the raw file with separate code, and they match.

| Measure | Predicted | Result |
| --- | --- | --- |
| Events with a place on the map | 80 to 90% | 84.5% |
| Kinds of entry with a place on the map | under 75% | 36% (15 of 42), a fail |
| Kinds needing no new concept | over 75% | 81% (34 of 42), 98.8% of events |
| Early steps | under 5%, fewer than 99% of shuffled maps | 0.21%; 1 of 2,000 shuffled maps did as well |
| Mined map | wins | wins: 25 needs and 0.14% early, against 20 and 0.21% |
| Wrong person found | at least 95% | 100% |
| Early step found | at least 95% | 100% |
| Missing receipt found | under 95% | **96.5%, so this prediction was wrong** |
| Wrong amount found | 0% | 0% |

By the mark set beforehand, the tool passes. The map does not: a published description names under half the kinds of thing the software records.

**The two 100% scores were close to guaranteed.** The same author wrote the faults and the checker, and those faults are exactly what it looks for. They show the code works, not that the rules matter.

**The missing-receipt pass hides a hole.** Of paid lines, 96% have exactly one receipt, and there every deletion is found. On lines with several receipts it is 2.2% (119 of 5,358), because the model asks whether *a* receipt exists, not whether there is one for each invoice.

**The low early-step rate is partly the software's doing.** 11 of the 20 needs were never broken once, most likely because the system refuses to record the step. Those tell us nothing about the map.

**The company's own rule could not be tested.** It says amounts must match, but on 98% of lines the log repeats one amount on every entry. The model could not have expressed the rule anyway.

### Looked at after scoring, so leads rather than tests

- **Nothing can be taken back.** 6.4% of lines have a cancelled, deleted or reinstated record. The checker flags 462 lines as paid before any receipt, but 341 of them never got a receipt and have a cancelled invoice, so "clearing" there is probably closing out the cancelled invoice and not a payment. It also misses 61 lines paid when every receipt so far had been cancelled.
- **Counting is only half a fix.** Requiring as many live receipts as live invoices finds 45% of deleted receipts on lines with several, and flags 0.7% of all paid lines. One invoice can cover several receipts, so each record needs to say which others it belongs to.
- **Who does what is cleanly separated in one place and not in another.** 219 people record receipts, 23 record invoices, and nobody does both. But 42 people recorded receipts for orders they had created themselves, on 3,717 lines (2.0%); five of them account for 72%. Whether that costs the company anything is not in the log.
- **Orders have more than one author.** 36% of changes to an order (9,206 of 25,821) were made by someone other than whoever created it.

## Running it

Download `BPI_Challenge_2019.xes` (van Dongen, 2019, [doi](https://doi.org/10.4121/uuid:d06aff4b-79f0-45e6-8ec8-e19730c248f1), CC BY 4.0; MD5 `4eb909242351193a61e1c15b9c3cc814`).

```bash
node read.js BPI_Challenge_2019.xes lines.jsonl && node rehearse.js lines.jsonl score
```

```bash
python3 verify.py BPI_Challenge_2019.xes && node explore.js lines.jsonl
```

`checklog.js` is a new program that checks entries one line at a time. The Lean proofs cover the map's rules, not this program.

## Written before the log was opened

`map.js` comes only from the dataset's published description. I remember parts of published analyses of this log, including some names of its actions, so these predictions are informed guesses rather than blind ones.

**Split.** Order lines whose first event falls in January to March 2018 are for working out what each log entry means. Lines starting April to December 2018 are scored once. Events dated outside January 2018 to January 2019 are set aside and counted.

**What counts as having a place.** Every kind of log entry gets one label, decided on the first three months:
- *step*: does a step on the map, or does it again (a changed price rewrites the order line);
- *arrival*: something from outside;
- *missing step*: not on the map, but could be added as a step without changing any concept (an approval, say);
- *no concept*: records, steps and holders cannot say it. Cancelling and deleting go here, because in the model a record is written or not, never withdrawn.

The plan's vocabulary score counts step and arrival only. The share that needs no new concept is reported beside it.

**Order.** A step is early if a record it needs has not been written by then on the same order line. If a kind of entry carries only a date, compare by day. Things the log never records (the need, the goods physically arriving) are skipped.

**Rivals.** (a) 2,000 shuffled maps: each step keeps its number of logged inputs, drawn at random. (b) A mined map: a step needs a record if that record came first at least 99% of the time in the first three months. The mined map wins if it states at least as many needs with no more early steps.

**Independence.** On each order line, whoever writes a record should not be whoever writes its grade. In the first two maps, one person must not record both the receipt and the invoice. Entries with no user are skipped.

**Planted faults.** 1,000 of each, in random scored lines, made by editing the raw entries. A fault is found if the right rule breaks on that line afterwards and did not before; lines where it already broke are left out and counted.
1. *Wrong person*: a receipt is re-entered under the user who recorded the invoice.
2. *Early step*: clearing is moved to between 1 minute and 48 hours before the first receipt.
3. *Missing receipt*: one receipt is deleted from a line that was paid.
4. *Wrong amount*: one invoice is raised by 10%.

**Predictions**

| Measure | Prediction |
| --- | --- |
| Events with a place on the map | 80 to 90%, so short of the 90% pass mark |
| Kinds of entry with a place on the map | under 75%, a fail |
| Kinds needing no new concept | over 75% |
| Early steps | under 5%, and fewer than 99% of shuffled maps |
| Mined map | wins: at least as many needs, no more early steps |
| Wrong person, early step | at least 95% found |
| Missing receipt | under 95% found, because the model asks whether *a* receipt exists, not one for each invoice |
| Wrong amount | 0% found: records in the model have no contents |

The tool passes if each of the first three kinds of fault is found at least 95% of the time. I expect the third to fail. The fourth is outside what the model claims, but the company's own rule is about amounts, so it is measured.

The plan's third claim, that broken rules cost the business something, can't be tested here: it needs an owner to judge the breaks.
