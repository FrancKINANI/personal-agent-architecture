# Quickstart: Kernel Walking Skeleton

Runnable scenarios that prove the feature end to end. They assume a Linux host
with Rust and Node available (`mise install` provisions both).

## Prerequisites

```bash
cargo build --workspace                       # build the workspace
cd tools/contract-check && npm install && cd - # checker dependencies
```

## 1. Contract validation (Gate SC-004)

```bash
mise run contract-check        # Node reference checker, must be green
cargo test -p pad-kernel schema_conformance
```

Expected: the Node checker accepts every canonical valid example and rejects
every invalid one; the Rust test asserts its validator reaches the same verdict
on the same files.

## 2. Create a project (User Story 1)

```bash
db=$(mktemp -u /tmp/padXXXX).db
cat > /tmp/cmd.json <<'JSON'
{
  "command_version": "1.0",
  "command_id": "cmd-demo-1",
  "request_id": "req-demo-1",
  "principal_id": "owner-0001",
  "operation": "project.create",
  "workflow_id": null,
  "expected_revision": null,
  "input": {
    "title": "Accounting migration",
    "objective": "Migrate before the closing.",
    "completion_criteria": ["Chart of accounts migrated"],
    "maximum_data_class": "D2"
  },
  "source_refs": [],
  "trace_id": "trace-demo-1"
}
JSON
cargo run -p pad-app -- project.create --db "$db" --command /tmp/cmd.json
```

Expected: `status: completed`, `new_revision: 1`, one `event_id`, `replayed: false`.

## 3. Idempotent replay (User Story 1)

Re-run the same command against the same `--db`. Expected: `replayed: true` and
the same `workflow_id` and `new_revision`; the database still holds exactly one
workflow and one event.

## 4. Read across a fresh process (User Story 2)

```bash
cat > /tmp/get.json <<'JSON'
{
  "command_version": "1.0",
  "command_id": "cmd-demo-2",
  "request_id": "req-demo-2",
  "principal_id": "owner-0001",
  "operation": "project.get",
  "workflow_id": "<workflow_id from step 2>",
  "expected_revision": null,
  "input": {},
  "source_refs": [],
  "trace_id": "trace-demo-2"
}
JSON
cargo run -p pad-app -- project.get --db "$db" --command /tmp/get.json
```

Expected: the rendered `state` matches the created project, including `draft`
status and revision 1.

## 5. Revision and idempotency conflicts (User Story 3)

Change only the trailing byte of `input.title` in a copy of `/tmp/cmd.json` while
keeping `command_id: cmd-demo-1`. Expected: `idempotency_conflict`, no state
change. (Revision conflicts require the mutation operations, added later.)
