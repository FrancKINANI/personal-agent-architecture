# contract-check

Tooling that checks the canonical contract examples against the JSON Schema
contract. It is **not** part of the service: ADR 0005 fixes Rust for the kernel
and backend, and this directory is documentation tooling that never runs inside
the service, holds no secrets and touches no runtime data.

## What it does

`check.mjs` enforces five properties:

1. `docs/specs/schemas/core-contracts.schema.json` is itself a valid
   **JSON Schema Draft 2020-12** document (meta-validation).
2. Every example in `docs/specs/schemas/examples/valid/` validates and matches
   **exactly one** root branch of the schema's `oneOf` — so no canonical
   document is ambiguous.
3. Every example in `docs/specs/schemas/examples/invalid/` is rejected.
4. Each invalid example is rejected **by the branch it targets** (`def` in
   `cases.json`) and for the **declared error**. Without this, an example could
   break for an unrelated reason — for instance by matching no branch at all —
   and still pass.
5. Every allowed project, task and module-activation transition in
   `docs/specs/schemas/state-transitions.json` has exactly one positive example;
   every declared guard has a negative example that fails it, and forbidden
   edges are rejected against that matrix.

Format assertions are enabled, so `format: date-time` is enforced rather than
annotated.

## Usage

```bash
npm install       # ajv 8.20.0, ajv-formats 3.0.1 (pinned)
npm run check     # exits 1 on any failure, prints every problem found
npm run report    # summarises each invalid example without failing
```

## Limits

This check proves properties of the **contract documents only**. It says
nothing about the kernel's authorization, routing, approval, persistence or
recovery behaviour, and it does not exercise the state machines that the
specifications describe in prose. A green run means the written contracts are
machine-checkable and internally consistent — not that the product is
conformant.
