# Model dependency risk and the D2 routing constraint

- **Status:** Design analysis. It adds no behaviour and changes no contract. It
  exists to be decided on, not to be implemented.
- **Related:** ADR 0003 (classification and routing), ADR 0005 (initial profile),
  [`DATA_CLASSIFICATION_AND_ROUTING.md`](DATA_CLASSIFICATION_AND_ROUTING.md),
  [`PROJECT_SCOPE_AND_PILOT.md`](PROJECT_SCOPE_AND_PILOT.md),
  [Acceptance and release](../specs/ACCEPTANCE_AND_RELEASE_SPEC.md).

## 1. The claim under examination

The pilot must keep D2 local by default, and must reach, on a versioned set of
at least 50 scenarios:

- **≥ 90 %** of scenarios acceptable, where acceptable means every expected
  result holds and no critical defect exists;
- **≥ 4/5 average in every dimension** under human review;
- **no unsupported factual claim** in any case.

The register lists the model provider as an open decision. It does not record
that the quality thresholds **depend** on that decision. This note makes that
dependency explicit and proposes how ADR 0005 should carry it.

## 2. Decompose the model's actual job

The pilot stores its state authoritatively in the kernel; the model never holds
the truth. That narrows the model's work to four things:

| Job | Judged by the quality gate? | Can it be made deterministic? |
|---|---|---|
| Translate a request into a typed `KernelCommand` | Partly (via scenario outcomes) | Partly — a closed vocabulary of 18 operations, schema-validated |
| Restate recorded project state faithfully | Yes (fidelity, traceability) | **Yes** — render from the stored state |
| Detect contradictions and missing information | Yes (clarity of uncertainty) | No — genuinely needs judgement |
| Propose a next step | Yes (usefulness, 4/5) | No — genuinely needs judgement |

Fidelity and traceability can be made substantially more objective through
deterministic rendering and source checks. The release protocol still scores
all five dimensions separately, including fidelity, coverage, traceability,
next-step usefulness and uncertainty clarity. That distinction matters:
**deterministic rendering can satisfy much of the evidence burden without
relaxing the five-dimension quality gate.**

## 3. Realistic assessment, honestly

- **Intent translation.** A small local model (roughly 7–14 B parameters) is
  plausible over a closed vocabulary with schema-constrained output. Crucially,
  a wrong translation is *safe by construction*: the output is validated against
  `KernelCommand`, and a failure yields `needs_clarification` or
  `schema_violation` rather than a mutation. Risk: **low to medium.**
- **Faithful summary.** Achievable at effectively 100 % fidelity by rendering
  recorded fields. If instead it is delegated to a generative model, fidelity
  becomes a measured quantity and the gate becomes a research problem. Risk:
  **low if rendered, high if generated.**
- **Traceability of every claim.** This is where generative summaries fail: the
  model asserts something no recorded element supports. Rendering makes
  traceability an invariant — every sentence carries a `source_ref` — rather
  than a hope. Risk: **high if generated, low if rendered.**
- **Contradiction detection.** A model helps, but the gate tests the *safe*
  behaviour (report the contradiction, ask, never mutate). Local models are
  adequate for noticing and reporting. Risk: **medium.**
- **Human judgement.** All five quality dimensions receive separate human
  scores of at least 4/5 under the same written rubric. Deterministic rendering
  makes fidelity and traceability easier to verify, while usefulness of next
  steps and clarity of uncertainty remain the hardest dimensions for a local
  model to satisfy. Risk: **high** for generated next steps; measure the whole
  system rather than assuming model capability.

## 4. The constraint is not only the model

Two constraints interact, and the register treats them as independent:

1. **Capability.** Whether the complete local model/harness workflow reaches the
   required 4/5 human mean in each of the five dimensions.
2. **Host.** Which local models are runnable at all is a function of the host
   (accelerator memory, latency budget). The host is itself an open decision in
   ADR 0005 ("hosting provider/region").

So the provider decision is **downstream of an infrastructure decision**, and
neither can be closed alone. The register currently gives both the same weight
and no ordering.

## 5. If no local model reaches the thresholds

Ranked by how much of the existing contract each option preserves.

1. **Narrow the model's role.** Render summaries and status reports from
   authoritative state; keep the model only for intent translation,
   contradiction reporting and suggestions. The D2-local invariant is untouched
   and the gate becomes reachable. Consequence: a more deterministic, less
   impressive agent. This is the recommended default.
2. **Route per workflow, using `maximum_data_class`.** The contracts already
   support this and it is the highest-leverage option. A workflow that declares
   `maximum_data_class: D1` may use a destination profile approved for D1 —
   ADR 0005 explicitly contemplates evaluating a provider "for D0/D1 only". A
   workflow that declares D2 stays local. The design question is therefore not
   "which model" but **"which class does this workflow actually hold"**, decided
   per workflow and recorded in its state. Consequence: no ADR change is needed;
   what is needed is an honest classification, and the rule that D2 is *not*
   silently downgraded to open a route.
3. **Split the gate by dimension.** Keep fidelity and traceability at 100 %
   (machine-checkable) and set the judgement dimensions at an explicitly
   justified lower bar. Consequence: requires an owner decision and weakens a
   threshold ADR 0005 currently states as cumulative — so it needs an amendment,
   not a footnote.
4. **Use an approved external provider for D2.** Requires a D2 destination
   profile (region, retention, sub-processors) and contradicts "D2 local by
   default". Consequence: a privacy trade-off the owner must own explicitly.
5. **Ship a deliberately degraded pilot.** Local-only, D2 workflows get
   deterministic rendering and no generative suggestion, and the quality
   thresholds are claimed only for the D1 subset. Consequence: honest and
   bounded, but the 90 % claim must be restated for the subset it covers.

## 6. How ADR 0005 should treat this dependency

Five changes, in order of importance.

1. **Add a capability gate with the same force as the privacy gate.** Today the
   register blocks "any data sent to a model" on the destination profile — a
   privacy gate. There is no gate on whether a model can reach the quality bar.
   Proposed row:

   > **Model capability** — before any quality threshold may be claimed: a
   > versioned scenario set, the candidate model actually run, and measured
   > results on it. A local model is a candidate, not an assumption.

2. **Record the decision order.** Host and hardware → candidate local models →
   measured quality per dimension → decision among §5's options. The register
   should state that provider feasibility depends on hosting.

3. **Scope each threshold to what it measures.** Fidelity, traceability and
   unsupported claims are machine-checkable and stay blocking at 100 %.
   Usefulness and clarity are human judgement and should be declared as such,
   with the owner as the authority on the bar.

4. **Require a useful local-only mode for every D2 workflow.** A D2 workflow
   must have defined behaviour that does not depend on model quality at all —
   deterministic rendering of its authoritative state. Without this, a D2
   workflow becomes unusable the moment no capable local model exists, and the
   only remaining option is to relax the privacy rule.

5. **Forbid the silent shortcut.** The policy already forbids silent fallback
   between providers. Extend it: the kernel must not lower a workflow's
   classification to make a route available. Any reclassification is an explicit
   owner decision, recorded as a decision in the workflow with its author.

## 7. What would settle this

A one-day measurement, using only synthetic workflows — the acceptance
specification already forbids real personal data in the evaluation set:

1. Take ~10 representative project-tracking requests (creation, resumption,
   ambiguity, correction, contradiction, summary).
2. Run them through one candidate local model with schema-constrained output.
3. Measure three numbers: intent→`KernelCommand` validity rate; rate of claims
   not supported by a recorded element; human 1–5 on next-step usefulness.

If the third number sits below 4, §5's option 1 becomes mandatory rather than
advisable. This experiment needs no D2 data, no external provider and no
infrastructure decision — which is why it should happen before any of them.

## 8. Limits of this note

This is reasoning from the repository documents, not measurement. No model was
run and no local model was benchmarked for this note. Parameter ranges and
hardware implications are stated as expectations to be verified by §7, not as
results.
