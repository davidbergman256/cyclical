# A checkable organization

An organization written as three things: **records** (what it keeps track of), **steps** (work that needs some records and writes others) and **holders** (who does a step: a person, software or an agent). Work is the node, records are the wires, and the holder is only a label.

- `Org.lean`: the definitions, nine rules and the theorems that hold for every organization. Needs Lean 4 (checked with 4.33.0), no libraries.
- `orgs.js`: the dental clinic, coffee roaster and architecture studio from the flow maps, in this form. The single source for everything below.
- `Businesses.lean`: generated from `orgs.js`; Lean decides each rule for each business, for the clinic after the agent rollout, and for each repaired version.
- `check.js`: the same nine rules in JavaScript, plus where each one breaks and the smallest repair.
- `index.html`: the interactive page.
- `test.js`: compares the two checkers on 1,500 random organizations, replays the clinic's six stories, and tries every one- and two-change reorganization.

- `log-test.md`: the plan for testing this on a real practice's log.
- `rehearsal/`: that test tried on a public purchasing log, with predictions, code and results.

```bash
node build.js && lean -o Org.olean Org.lean && LEAN_PATH=. lean Businesses.lean
```

```bash
LEAN_PATH=. node test.js "$(which lean)"
```

## What this is not

A pass means the structure holds together, not that the business does well. Three things stay outside it: whether the map matches the business, whether each step is done well, and whether the list of things owed to the outside says what the business is for.

The businesses are composites, and turning their flow maps into steps, records and grades was a judgment call. The replay is a weak test, because the stories were written along with the maps. A real test needs an event log from a real business.
