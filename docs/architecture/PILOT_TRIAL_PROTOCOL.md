# Pilot trial protocol: conversation capture and delayed resumption

**Status:** proposed operational protocol, not a normative contract and not
evidence of pilot readiness. It does not authorize real project data before
gate 2 closes. A synthetic practice run may use the current deterministic
foundation before then.
**Related:** [Product scope and pilot](PROJECT_SCOPE_AND_PILOT.md),
[implementation status](IMPLEMENTATION_STATUS.md),
[limitations and open questions](LIMITATIONS_AND_OPEN_QUESTIONS.md),
[acceptance and release](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md).

## Purpose

Test one narrow question: does recording a working conversation in the
deterministic project tracker help the owner resume the work days later with
less re-explanation and fewer memory or attribution errors?

The trial uses one recurring use case for one owner and one project:

> **Conversation capture and delayed resumption.** After a substantive personal
> working conversation, the owner records the durable part as one project
> (objective, completion criteria, tasks and owner-confirmed decisions). At
> least two days later, the owner resumes from the project record first, then
> corrects anything missing or wrong.

No model, agent runtime, executable module or external effect participates. This
is deliberate: the trial must separate the value of durable capture and
resumption from model quality.

## What the current foundation can and cannot represent

The deterministic kernel can create and update a project, add dependent tasks,
record owner-confirmed decisions, export the state and history, and preserve it
across sessions. That is enough to run the trial manually.

Current limits must be recorded as observations rather than hidden:

- there is no separate proposal, assumption or open-question entity; the trial
  records only owner-confirmed decisions and tracked tasks;
- `source_refs` resolves to retained identifiers inside the same workflow, not
  to an external conversation message or URL: `task.add` accepts retained event
  identifiers, while `decision.record` accepts retained event or task
  identifiers;
- the `pad-web` decision form does not expose source references; linking
  retained sources requires the `pad-app` CLI command envelope;
- the readable Markdown export shows decision sources but not task source
  references; JSON export includes both.

These are inputs to the next implementation decision, not reasons to add fields
before use demonstrates the need.

## Preconditions

1. Gate 2 is closed for real data: the deletion-ledger mirror and encrypted
   backup generations are on the verified separate encrypted medium, 30-day
   retention there is confirmed, and a production-size clean-location restore
   with measured RPO/RTO is recorded.
2. The owner completes one synthetic practice cycle with the normal local
   interface and CLI commands, including a backup and restore check on a
   disposable instance; the practice cycle is not scored.
3. One live project is selected. Prefer low-sensitivity content (`D1`) even
   though the contract permits `D2`; `D3` and unknown data are never entered.
4. The original conversation or notes stay available outside the system for
   comparison after the resume attempt. Do not paste private source text into
   a commit, issue or model prompt.

## Trial cycles

Run three capture-and-resume cycles over 7–14 days. Every resumption happens at
least 48 hours after its capture.

### Capture session (timed)

1. Start a timer. Open the one project.
2. Update the objective, completion criteria and status if they changed.
3. Add or update tasks so the next action is explicit; keep completed tasks
   completed instead of deleting them.
4. Record owner-confirmed decisions. Where a retained workflow source exists,
   attach it; do not invent a source reference.
5. Stop the timer. Record capture duration, number of changes, and any missing
   field or awkward step in the local trial log.

### Resumption session (timed, system first)

1. At least 48 hours later, start a timer and read only the project page or
   export. Do not reread the original conversation yet.
2. Write a short restatement in the local trial log: objective and criteria,
   current status, recorded decisions, chosen next action and remaining
   uncertainty.
3. Stop the timer. This is the system-first resume time.
4. Compare the restatement with the project record and then with the original
   conversation. Count mismatches, missing items, misattributed facts and
   corrections needed.
5. Apply the corrections through normal owner commands; note the number of
   corrections and whether they were capture omissions, wrong wording, or a
   fact attributed to the wrong source.
6. For a time baseline, time one pass starting from the original conversation
   and producing the same restatement; record that time separately.

Repeat until three cycles complete or a stop condition is reached.

## Measures

| Measure | Definition |
|---|---|
| Time saved | Baseline reconstruction time minus system-first resume time, in minutes |
| Resume quality | Owner score 1–5 for how well the restatement matches recorded objective, criteria, status, decisions and next action; 1 materially fails, 3 partially meets and needs correction, 5 fully meets with clear evidence |
| Memory errors | Missing or wrong items found when comparing the restatement with the record and original conversation; count separately by type |
| Misattributed facts | Claims restated or recorded as owner-confirmed that the source does not support, or a decision recorded where the original was only a suggestion; count separately |
| Corrections | Owner edits required after resumption, by type and count |
| System data errors | Loss, duplication or revision inconsistency in stored data; any occurrence is blocking and stops the trial |

Trial data belongs in a local log outside both repositories. Commit only
counts, durations and de-identified notes; never commit real project content,
exports, backups or tokens.

## Provisional success criteria

The owner confirms or adjusts these thresholds before the first scored cycle;
they are a starting proposal, not an accepted product promise.

- three valid capture-and-resume cycles are completed;
- no system data error occurs;
- at least two of three restatements are accurate enough to identify the next
  action without rereading the source conversation, with a resume quality
  score of at least 4/5;
- zero misattributed facts;
- at most one correction per cycle;
- median system-first resume time is at least 30 % shorter than the baseline,
  or under five minutes.

A negative result is useful: if capture takes more time than it saves, or the
restatement is consistently incomplete, the next slice should simplify the
capture path or change the model before adding agent features.

## Stop conditions

Stop the trial immediately if backup or restore evidence is in doubt, a
workflow is lost or altered unexpectedly, storage or ledger errors appear, data
is exposed, or the owner loses trust in the record. Do not delete or reset the
instance until a restore has been verified; record what happened.

## What the trial does not prove

It does not evaluate a model-provider candidate, an agent profile, a harness,
multi-agent coordination, executable modules, external effects, remote access
or high availability. It is not a security audit and does not replace the
blocking acceptance gates. It tests whether the recorded project state is
useful enough to justify building the next layer.

## Synthetic mechanics check (2026-12-17)

A disposable SQLite instance was populated with synthetic content through
`pad-app`: owner bootstrap, session, `project.create`, two `task.add` commands
with a dependency, one `decision.record` linked to both task identifiers, then
Markdown and JSON `project.export`, each in a fresh process.

Observed: all commands completed; the Markdown export at revision 4 contained
the objective, criterion, both tasks with the dependency, the decision with its
two sources, and four ordered owner events. The JSON export retained the task
source reference. Two frictions were confirmed: using a task identifier in
`task.add.source_refs` is refused as `dependency_unavailable` because that
field requires a retained event identifier, and the Markdown export omits task
source references even though JSON retains them. This was synthetic mechanics
verification only, not a trial cycle and not pilot readiness.
