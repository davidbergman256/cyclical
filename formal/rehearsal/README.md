# Rehearsal on a public purchasing log

Step 1 of [the test plan](../log-test.md): try the method on the BPI Challenge 2019 log before asking a dental practice for anything. The log covers 251,734 order lines at a Dutch paint company.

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
