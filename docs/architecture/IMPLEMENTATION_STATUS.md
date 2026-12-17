# Implementation status and handoff

This document exists so that a fresh session, with no conversation history, can
continue the implementation without re-deriving decisions or repeating finished
work. It records what is implemented, how it was proven, what is deliberately
open, and in what order to proceed.

It is a status report, not a normative specification. When it disagrees with a
specification, ADR or contract, those win and this file is corrected.

**Snapshot: 2026-12-17.**

| Repository | Revision | State |
|---|---|---|
| `personal-agent` (code) | `3b6e956` | clean, pushed |
| `personal-agent-architecture` (docs) | current `main`, including this file | clean, pushed |

The system is **not pilot-ready** and must not hold real project data yet. The
gates that block that are listed in
[Gates](#gates-in-recommended-order) and in
[Limitations and open questions](LIMITATIONS_AND_OPEN_QUESTIONS.md#readiness-status).

**Next action: close gate 2's physical evidence** — the off-host deletion-ledger
mirror, the 30-day prune and the storage-scale rehearsal script are implemented;
what remains is to place the ledger mirror and the encrypted backup generations
on the selected medium (dedicated USB 3.2 Gen 2 SSD, 500 GB–1 TB, LUKS2;
purchase pending), confirm the 30-day retention there, and run
`scripts/backup-rehearsal.py` on it at the largest expected dataset. Gate 3
(passphrase rotation and recovery) closed on 2026-12-10 and gate 4 (owner-facing
local interface) closed on 2026-12-17, so gate 2 is the only remaining
pre-runtime gate. Keep this line and the snapshot current at the end of every
slice.

## Resuming in a fresh session

Read, in this order:

1. this file;
2. [Limitations and open questions](LIMITATIONS_AND_OPEN_QUESTIONS.md), section
   "Readiness status";
3. [System spec](../specs/SYSTEM_SPEC.md), sections "Path of a project command"
   and "Local identity and sessions";
4. the task log at
   `personal-agent/specs/001-kernel-walking-skeleton/tasks.md` in the code
   repository (a sibling checkout).

Then verify the workspace is what this file claims:

```bash
cd ~/lab/projects/personal-agent
git status --short && git log --oneline -1
cargo fmt --all --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace
mise run contracts:check
```

Expected at this snapshot: both trees clean, fmt clean, clippy clean,
**189 tests passed, 0 failed, 1 ignored locally** (the ignored test is the
PostgreSQL integration test, which runs in CI against a disposable loopback
database), and no contract drift. The suite takes about 90 s in debug because
Argon2id is intentionally slow.

For a working CLI flow (bootstrap, session, create, read, and the refusals), see
`personal-agent/specs/001-kernel-walking-skeleton/quickstart.md`.

## What is implemented

The kernel is a deterministic command processor over a versioned contract, with
one owner, a local SQLite store and a bounded portable archive.

| Slice | State | Where |
|---|---|---|
| Command envelope, Draft 2020-12 validation, canonical conformance | done | `crates/kernel/src/validation.rs`, `contracts/` |
| Project lifecycle: create, get, list, update, export, delete, and the full transition matrix | done | `crates/domain`, `crates/kernel/src/service.rs` |
| Tasks: add, update, ready/start/wait/complete/cancel, dependencies | done | `crates/kernel/src/service.rs` |
| Decisions and kernel-issued single-use deletion approvals | done | `crates/kernel/src/service.rs`, `crates/store/src/sqlite.rs` |
| Idempotency, revision conflicts, state+event+journal in one commit | done | `crates/store/src/sqlite.rs` |
| Ordered, checksummed, forward-only migrations `0001`-`0006` | done | `crates/store/src/sqlite.rs` |
| Portable archive creation (`archive.create`) and verification (`archive.inspect`) | done, bounded | `crates/kernel/src/archive.rs` |
| Portable archive import (`archive.import`): preview, empty-instance restore, owner rebinding, collisions, one transaction | done | `crates/kernel/src/service.rs`, `crates/store/src/sqlite.rs` |
| Local owner identity: bootstrap, Argon2id, opaque sessions, kernel gate, passphrase rotation and documented offline recovery | done | `crates/store/src/identity.rs`, `crates/kernel/src/service.rs`, `crates/app/src/main.rs` |
| Independent deletion ledger: durable intent before purge, mandatory off-host mirror, fail-closed, restore replay | implemented; the physical mirror medium is pending purchase | `crates/store/src/ledger.rs`, `crates/store/src/sqlite.rs` |
| Encrypted backup: snapshot + ledger, Argon2id/ChaCha20-Poly1305, clean-location restore | done, local file only; selected SSD pending purchase and verification | `crates/store/src/backup.rs`, `crates/app/src/main.rs` |
| PostgreSQL adapter | works directly; local-only and no session store, so the CLI refuses it | `crates/store/src/postgres.rs` |
| Readable per-workflow export (`project.export`) | done | `crates/kernel/src/export.rs` |
| Loopback owner web interface: server-rendered pages, session-gated CSRF forms, Host/Origin checks, error mapping | done | `crates/web/` |

Not implemented: approval rejection or revocation beyond deletion, model
routing, agent runtime, module runtime, external effects, a verified off-host
ledger and backup medium, and a production-size restore rehearsal.

### Pilot trial preparation

The [pilot trial protocol](PILOT_TRIAL_PROTOCOL.md) proposes the first
small-scale use: one project, conversation capture into tasks and
owner-confirmed decisions, then delayed resumption from the stored record. It
runs only after gate 2 closes. No model, agent runtime, executable module or
external effect participates, and the protocol is not evidence of usefulness.

A synthetic mechanics check on 2026-12-17 used `pad-app` on a disposable SQLite
file: owner bootstrap, session, `project.create`, two `task.add` commands with a
dependency, one `decision.record` with two task sources, and Markdown/JSON
exports each in a fresh process. All commands completed; the Markdown export at
revision 4 contained the objective, criterion, tasks, dependency, decision with
sources and four ordered owner events. It confirmed two frictions to keep
visible: `task.add.source_refs` accepts retained event identifiers only, and
the Markdown export does not show task source references (JSON does). This is
not a trial cycle and does not change pilot readiness.

### Security posture, as implemented

| Concern | Current behavior |
|---|---|
| Caller identity | `principal_id` is a claim; `ApplicationService::authenticated` accepts it only when a live session proves exactly that principal. The token travels beside the command, never inside it. |
| Credentials | One owner passphrase, minimum 15 characters (NIST SP 800-63B-4 floor for a single factor), read from stdin only, stored as an Argon2id PHC string. `principal.singleton` makes a second owner a database error. `owner.rotate` re-verifies the old passphrase before installing a new hash, and the CLI proves the acting session before reading either secret. Recovery is offline: copy the database, delete `session` and `principal`, bootstrap again; the new owner gets a new `principal_id`. The backup passphrase has the same floor; no common-secret blocklist is applied and the threat model still assumes the backup file is protected by its passphrase and physical custody. |
| Sessions | 256-bit opaque token, returned once; the row stores only its SHA-256, principal, creation, expiry and revocation. Lifetime 12 h. `session.close` is idempotent. `owner.rotate` revokes every other live session of the owner in the same transaction that swaps the hash. |
| Fail-closed | With no owner bootstrapped, `session.open` and every command return `unauthenticated`. There is no default principal. |
| Archive input | Bounded: 32 MiB per container, 8 entries, 4 MiB per manifest, 8 MiB per record file; entry count checked before names are read; each file read through `take(limit + 1)`. Creation applies the same ceilings. Import runs the same verification on the raw bytes, requires the command's `sha256` to match them, and writes only into an empty instance in one transaction. |
| PostgreSQL transport | `NoTls`; every non-loopback host is refused before a connection is attempted. Loopback and Unix sockets only. The CLI refuses `--backend postgres` because it has no session store. |
| Deletion | Consumes a single-use, expiring approval bound to the workflow revision; appends a durable intent to the append-only deletion ledger, copies it to the mandatory off-host mirror with an atomic `fsync`ed replace, and fails closed if either write fails; keeps a content-free tombstone and the consumed approval. Every intent is reapplied when a store opens, so a restored snapshot cannot resurrect a deleted workflow. |
| Web interface | `pad-web` binds `127.0.0.1` only and runs in the foreground under the owner's account. Identity is the same opaque session model through the `pad_session` cookie (`HttpOnly; SameSite=Strict`, 12 h). Every authenticated POST checks a CSRF token derived as `sha256("pad-csrf-v1\n" || session_token)`. A foreign `Host` is 400 and a foreign `Origin` on POST is 403. Pages are server-rendered HTML with no script or framework; responses carry `no-store`, `nosniff`, frame denial, `no-referrer` and a no-script CSP, and dynamic text is escaped. The adapter holds no policy: it builds `KernelCommand` envelopes and lets the kernel refuse. |

## Invariants that must not be broken

1. The documentation repository is the source of truth. A behavior change and
   its specification, contract or ADR change land in the same change.
2. `contracts/` is a verbatim copy. Edit `docs/specs/schemas/` in the docs
   repository, then `mise run contracts:sync`; never edit the copy directly.
3. Migrations `0001`-`0006` are checksummed and forward-only. Add `0007`, never
   edit an applied entry.
4. The kernel owns policy. An adapter, CLI or module may not re-implement or
   bypass the identity gate, validation, ownership or transition rules.
5. `ApplicationService::unauthenticated` is the deliberately alarming
   policy-free constructor for in-process tests and trusted internal
   composition. Every production entry point must use
   `ApplicationService::authenticated`; there is no default-allow constructor.
   The real binary is pinned by `crates/app/tests/entry_point.rs`: a command
   without a session is refused before its file is read.
6. Every durable mutation writes state, event and idempotency record in one
   commit.
7. Errors are stable wire codes. `unauthenticated` means identity was not
   proven; `forbidden` means it was proven but the request is not allowed.
8. The passphrase is never stored, logged or accepted in `argv`. It comes from
   stdin. The session token is accepted through `--session`, which is visible in
   the process list, or through `PAD_SESSION`, which is preferred for scripts.

## Gates, in recommended order

Each gate is done only when it has a passing test, a mutation that kills it, an
end-to-end proof where a CLI path exists, and a documentation update in the same
change.

The order follows the project's stated priority: portable, restorable data
first; the interface and model assistance after the local foundation is
dependable. Identity rotation and recovery were independent of that order and
closed on 2026-12-10.

### 1. Archive import — done 2026-12-04

`archive.create` and `archive.import` now form a complete round trip: a
container produced by one instance restores into a freshly bootstrapped empty
instance, and the importing owner can read the restored workflow, its tasks,
decisions and events.

Evidence: nine integration tests in `crates/store/tests/archive_import.rs`
cover the round trip, preview, digest mismatch, tampered record, non-empty
instance collision, idempotent replay, forced partial-write failure, an
archived approval that cannot authorize a deletion, and owner rebinding. Two
new verification tests cover duplicate identifiers and a dangling task
dependency. Mutations that disable the digest comparison, the empty-instance
guard, the command-journal row or the identifier check each turn at least one
test red. The CLI proof exports from one database, previews and applies into a
second, reads the restored workflow as the new owner, replays the same command
as `replayed: true`, and refuses a second import with the colliding workflow
named.

### 2. Deletion ledger, encrypted backup, restore rehearsal — in progress

The independent deletion ledger is implemented as an append-only JSONL file:
`project.delete` appends a minimal intent (`workflow_id`, `command_id`,
fingerprint, `expected_revision`, sequence), flushes and `fsync`s it, copies it
to the configured off-host mirror, and only then purges; a write or mirror
failure rolls the transaction back and the workflow survives. A completion
record follows the commit. Every open replays the whole ledger before serving, so
a restored snapshot is purged of anything the ledger says was deleted. An
exclusive advisory lock (`<ledger>.lock`) wraps each read-modify-append cycle and
the file is reloaded under it, so two processes opened on the same ledger cannot
reuse a sequence or overwrite each other's view. The PostgreSQL adapter has no
ledger and therefore refuses `project.delete`.

The mirror is mandatory for `project.delete`: `--ledger-mirror` (or
`PAD_LEDGER_MIRROR`) names the protected copy, which is published with a private
`0600` temporary file, `write_all`, `sync_all` and an atomic `rename`, followed
by a best-effort parent-directory `fsync`. A missing or unwritable mirror refuses
the deletion. A mirror that records a command the local ledger does not is never
overwritten, because that would destroy evidence; the deletion is refused until
the operator reconciles it. A pending intent absent from the mirror prevents the
store from opening, while a restore finishes its pending intents from the ledger
supplied to it, which is itself the protected evidence.

Evidence: fourteen integration tests in `crates/store/tests/deletion_ledger.rs`
cover intent+completion, fail-closed on an unwritable ledger, restore replay,
pending-intent recovery, a reused command id with another fingerprint, a store
without a ledger, monotonic sequences, eight concurrent writers that must
produce distinct sequences, a torn trailing fragment that is ignored and
repaired, a deletion refused without a mirror, an unwritable mirror that leaves
the workflow and a pending intent, the mirror being a complete copy, a pending
intent that refuses to open without its mirror, and a mirror ahead of the local
ledger that is never overwritten. Disabling the durable write, the completion,
the recovery pass, the inter-process lock, the mandatory mirror, the mirror
publication, the pending-intent mirror check, or the ahead-of-local refusal each
turns at least one test red. The CLI proof deletes without a mirror and gets
`dependency_unavailable` with the workflow intact, then deletes with
`--ledger-mirror`, shows both records in both files byte-identical, opens a
pre-deletion snapshot with the same ledger and finds the workflow gone with its
tombstone restored.

The encrypted backup is implemented in `crates/store/src/backup.rs`.
`backup.create` snapshots the database with `VACUUM INTO`, then reads the ledger,
and seals a manifest plus both blobs with ChaCha20-Poly1305 under an Argon2id key
derived from a 15-character passphrase read from stdin. Reading the ledger after
the snapshot is a correctness rule: an intent is durable before its purge, so a
later ledger read explains any absent workflow the snapshot shows. The plaintext
snapshot runs in a private `0700` directory as a `0600` file and both are removed
on every path; the final container is written to a private temporary file,
flushed, and published with a hard link, which refuses an existing target
atomically. The snapshot and the container are capped at 1 GiB because the
profile holds them in memory. The manifest
records both SHA-256 digests and the ledger high-water sequence; the file is
written `0600` and never overwrites. `backup.restore` refuses a non-clean
target, verifies the digests and sequence, applies the ledger by opening the
store, then revokes snapshot sessions and expires pending approvals before
serving. The embedded ledger is refused unless the operator passes
`--newest-ledger` or explicitly acknowledges it with
`--accept-embedded-ledger`: restoring the backup's own older ledger can
resurrect a workflow deleted after the backup, so that choice must be explicit.

Evidence: thirteen integration tests in `crates/store/tests/backup.rs` cover the
round trip, business text absent from the file, a crash-window intent completed
from the embedded ledger, a newer external ledger applied and an older one
refused, wrong passphrase and tampering, an existing target, the manifest shape,
a corrupt ledger, a short passphrase, session/approval invalidation, an
unacknowledged embedded ledger refused, a failed write that leaves no target,
an oversize file refused before it is read, and a deletion raced against a
backup that must still carry its evidence. Removing the external-ledger
handling, emptying the embedded ledger, skipping invalidation, disabling the
passphrase floor, reverting the atomic hard link to a plain rename, or reading
the ledger before the snapshot each turns at least one test red.

Daily generations expire by the date in their file name.
`backup.prune --backup <dir> --keep-days <n>` is a preview; `--apply` removes
the expired files. Only regular files named exactly `YYYY-MM-DD.padbak` are
candidates, the window is inclusive, symlinks, directories and other names are
never followed or touched, a zero window or a non-directory is refused, and the
newest generation always survives a long pause. Five integration tests in
`crates/store/tests/backup_prune.rs` cover the preview, the inclusive boundary,
an apply that removes only expired files, the newest generation surviving, and
foreign names, directories and symlinks being ignored. Removing the newest
guard, the `is_file` check, the preview switch or the inclusive comparison each
turns at least one test red. The CLI preview listed two expired generations and
left every file in place; `--apply` then removed exactly those two and kept the
newest three plus `notes.txt` and the `ledger/` directory.

Clean-location rehearsal on 2026-12-05: a 115,033-byte backup was created in
0.579 s, the workflow was deleted, and `backup.restore` with the newer ledger
completed in 0.688 s; the restored database had zero workflows, one tombstone
and the deletion journal row, and the old session was refused. The backup file
contained no project title. This is a toy-size RTO observation, not a
production-size measurement; the daily schedule still defines RPO ≤ 24 h.

Storage-scale rehearsal on 2026-12-09 with `scripts/backup-rehearsal.py`, release
binary, 5,000 workflows / 50,000 tasks / 250,000 events (74.6 MB database): the
synthetic seed took 3.0 s, `backup.create` 1.22 s at 291 MiB peak RSS,
`backup.restore` 1.08 s at 222 MiB, all restored counts identical, integrity
check `ok`, and the sealed file contained no plaintext title. This is a
laptop-scale measurement, not the physical medium and not the largest expected
dataset; the script is reusable with `--workflows`, `--tasks` and `--events`,
runs as a CI smoke test at 20 workflows, and records RTO in JSON. Peak RSS is
roughly four times the payload at this size, so the 1 GiB cap must be measured
at the top of the range before real data.

Remaining for this gate: place the encrypted generation and the ledger mirror on
the physically separate medium selected above; purchase the device, verify it,
confirm its 30-day retention, and repeat the restore rehearsal on it with a
production-size database. Until then the ledger, its mirror and backups are files
on this host, and the PostgreSQL adapter refuses deletion.

Required by the persistence and recovery specification before real data.

Acceptance: deletion fails closed when the independent ledger cannot be written;
the ledger accompanies each backup generation; a restore applies the newest
ledger before serving; a restore on a clean location is rehearsed and recorded
with RPO/RTO evidence. Backups are encrypted client-side on a medium distinct
from the primary disk.

### 3. Passphrase rotation and recovery — done 2026-12-10

`owner.rotate` closes the identity gap. The CLI resolves the acting session from
`--session` or `PAD_SESSION` and proves it before reading either secret, so an
unproven caller cannot make it consume stdin. The store then opens one immediate
transaction, re-authenticates the token, re-verifies the old passphrase, installs
a new Argon2id hash under the same 15-character floor, and revokes every other
live session of the owner; the command reports how many it revoked. A wrong old
passphrase, a weak new one, or an unknown, expired or revoked session leaves the
hash and the sessions untouched. The choice of "every session except the acting
one" is stated in the system spec.

Recovery has no in-application path, by design: a command that rewrites the owner
without a passphrase would be an unauthenticated root key. The documented
procedure is offline and owner-executed — copy the database, delete every
`session` row and the single `principal` row, bootstrap again. The recovered
instance has a new `principal_id`; command, approval and tombstone rows keep the
identifier they were written with, so history names the old owner. Restoring a
backup is the other route: the snapshot's passphrase hash still works, and the
restore revokes the sessions the snapshot held. Rotation does not reach old
generations, so an old backup and its passphrase still authenticate against a
restored copy.

Evidence: five new store tests cover re-hash plus revocation of the other
sessions, a wrong old passphrase that changes nothing, a weak new passphrase that
changes nothing, an unknown or revoked acting session, and the documented
offline recovery. Two entry-point tests run the real binary: the pre-check
refusal happens before stdin is read, and the full rotate path re-hashes, revokes
the other session, refuses the old passphrase afterwards and keeps the acting
session usable for a second rotation. Mutation proofs: skipping the old-passphrase
verification, installing the old hash, dropping the length floor, revoking no
session, revoking the acting session, ignoring a revoked token, moving the CLI
pre-check after the secret read, and deleting only the sessions during recovery
each turn at least one test red. CLI run: bootstrap, rotate with the old and new
passphrases, `status: rotated` with `revoked_sessions: 0` for a single session,
then the old passphrase is refused and the new one opens a session.

### 4. Owner-facing local interface — done 2026-12-17

`pad-web` is a loopback-only, server-rendered owner interface over the same
kernel and store. It adds no policy: form fields become a `KernelCommand` for
`ApplicationService::authenticated`, and transitions, validation, ownership,
revisions and approvals remain the kernel's decisions. Identity is the same
opaque session model through the `pad_session` cookie (`HttpOnly;
SameSite=Strict`, 12 h); sign out revokes the session server-side. Every
authenticated POST checks a CSRF token derived as
`sha256("pad-csrf-v1\n" || session_token)` without storing a second secret. The
`Host` header must name the loopback listener (400 otherwise), and a present
`Origin` on POST must match (403 otherwise). Responses carry `no-store`,
`nosniff`, frame denial, `no-referrer` and a no-script CSP; dynamic text,
including exports, is escaped; request and form sizes are bounded and duplicate
form fields are refused. There is no JavaScript and no frontend framework.

The pages cover the owner's local flows: one-time setup, sign in and sign out;
project list, create, read, update and the full transition matrix including
completion evidence mapped to retained event or task identifiers; task add,
update and transitions; decisions; Markdown and JSON export; and deletion
through a kernel-issued confirmation. A hidden revision gives 409 on stale
edits and a hidden per-form `command_id` makes replay idempotent. Unauthenticated
`GET` redirects to `/login`, unauthenticated `POST` is 401; forbidden, conflict,
schema, unavailable storage and missing-mirror outcomes map to distinct
403/409/422/503 pages and change nothing.

Evidence: 23 unit tests in `crates/web` cover the bounded HTTP parser and
headers, form parsing, HTML escaping, page rendering including export
escaping, and Origin refusals including the opaque `null` preview case with a
pointer to a normal browser tab; 6 integration tests in
`crates/web/tests/interface.rs` run a real
loopback socket against a real SQLite file and cover setup/login/CSRF/escape/
logout, stale-revision conflict with idempotent replay, Host/Origin/session/
unknown-route refusals, storage lock returning 503 with no change, the full
owner flow (transitions, tasks, decisions, export, completion evidence,
approval and deletion with two mirrored ledger records), and deletion without
a mirror failing closed with 503 and no purge. Two store tests cover
`has_owner` and CSRF derivation. Mutation proofs: defeating the Host check,
Origin check, cookie flags, CSRF check, logout revocation, HTML escaping,
baseline headers, duplicate-field refusal, conflict-status mapping, hidden
command-id preservation, unauthenticated POST status, second-bootstrap refusal,
confirmation-id forwarding, completion-evidence forwarding or task-operation
forwarding each turns at least one test red (15 mutations). Runtime proof: the
real `pad-web` binary ran on an ephemeral loopback port; setup, refused wrong
passphrase, login with the cookie flags, project create with escaped markup,
activate, task add and ready, decision, Markdown export, approval issue and
confirmed deletion all succeeded, the mirror held the two ledger records, a
foreign `Host` returned 400, a foreign `Origin` and missing CSRF returned 403,
logout revoked the cookie, and server output never contained the passphrase.

The interface is still local-only; OIDC, multi-user access and remote hosting
remain out of scope, and the physical deletion mirror and backup medium remain
gate 2's open evidence.

### 5. Model assistance behind an adapter

Only after the local foundation is dependable. Begin with a mock provider; use
NVIDIA NIM for synthetic data only, within the recorded terms, with no cost and
no private data. The 50-case corpus is the gate before model proposals can
influence workflows.

### 6. Agent runtime and module isolation

Later. Executable modules must run outside the kernel under the module protocol
and an enforced OS boundary. Do not start this before gates 1-4 are closed and
the harness contract exists.

## Working protocol for the next slices

1. Write the failing test first and observe the failure (RED). A compile error
   from a missing API is an acceptable first RED, but the test must fail for the
   intended reason before implementation.
2. Implement the smallest change that satisfies the test.
3. Prove the test is meaningful by mutation: remove or invert the guard and
   confirm at least one test goes red. Restore the code and re-run.
4. Prove the path by execution, not by reading: run the CLI or a real database
   and record the observed output.
5. Update the specification, the contract if it changed, the ADR if a decision
   changed, and the task log in the same change.
6. Run the full gates: fmt, clippy with `-D warnings`, the whole test suite, and
   `mise run contracts:check`.
7. Commit and push each repository separately. The docs repository is nested
   inside the code checkout and ignored by the code repository.
8. Update this file: the snapshot, the implemented-slice table, the evidence and
   the next action. A slice that is not recorded here is invisible to the next
   session.

## Environment notes and traps

- **Argon2id is slow in debug by design.** Identity tests take ~23 s and the
  full suite ~64 s. Do not weaken the parameters to speed tests; if a test needs
  speed, change the number of verifications, not the cost.
- **The PostgreSQL test is ignored** unless `PAD_TEST_POSTGRES_URL` points at a
  disposable database. Its absence is expected, not a failure.
- **Contracts drift check needs the docs repository** checked out beside the
  code one. `scripts/docs-repo.sh` resolves it. CI requires the
  `ARCH_REPO_TOKEN` secret on every push to `main`: a fork pull request skips
  the check because it cannot read the secret, but a green `main` never means
  "drift unchecked". The token is a fine-grained personal access token scoped to
  `personal-agent-architecture` with `Contents: read-only` and nothing else.
- **Archify diagrams** need a Chromium-family browser:
  `ARCHIFY_CHROME=/usr/bin/brave`. Sources are in `docs/diagrams/src/`; the
  lifecycle cites the docs repository (`--repo-root .`), the other three cite
  the code repository (`--repo-root ../personal-agent`). After a code change
  that alters a cited file, update the pinned revision in the source and
  regenerate; artifacts reproduce byte-identically.
- **The ERD is generated at `standard` quality** because 81 columns need to stay
  legible; the other three diagrams use `showcase`.
- **Old development data is not adopted.** Bootstrap mints a new `owner-...`
  identifier; workflows written before the identity slice under a claimed
  `owner-0001` are not reachable by the new owner. This is deliberate: adopting
  the old identifier would carry the unproven claim forward. Export such data
  with the pre-identity build if it matters, then import it into a new instance
  with `archive.import`.
- **The session token is visible in `argv`** when passed with `--session`;
  `PAD_SESSION` is the better channel for scripts. The passphrase is never
  accepted in `argv`.

## Repository map

Code repository `personal-agent`:

| Path | Contents |
|---|---|
| `crates/domain` | Command and state types, state machines, error codes, no I/O |
| `crates/kernel` | Validation, application service, identity policy, archive, export |
| `crates/store` | SQLite and PostgreSQL adapters, migrations, identity storage |
| `crates/app` | `pad-app` CLI and composition root |
| `crates/web` | `pad-web` loopback owner interface and HTTP/form/HTML helpers |
| `contracts/` | Verbatim copy of the canonical schemas |
| `specs/001-kernel-walking-skeleton/` | Spec, plan, tasks, quickstart |
| `scripts/` | Contract sync, backup rehearsal and repository status helpers |

Documentation repository `personal-agent-architecture`:

| Path | Contents |
|---|---|
| `docs/architecture/` | Intent, boundaries, status, decisions, limitations, trial protocol |
| `docs/specs/` | Normative behavior and the canonical schemas |
| `docs/contracts/` | Cross-component conformance promises |
| `docs/adr/` | Accepted decisions and their rationale |
| `docs/diagrams/` | Four generated diagrams and their JSON sources |
| `ROADMAP.md` | Ordered outcomes and gates by horizon |

## Where the truth lives

- Behavior: `docs/specs/SYSTEM_SPEC.md` and the other specs.
- Contracts: `docs/specs/schemas/core-contracts.schema.json`.
- Identity and deployment decisions:
  `docs/adr/0005-initial-implementation-profile.md` and
  `docs/architecture/DEPLOYMENT_AND_MODEL_DECISIONS.md`.
- Gaps and readiness: `docs/architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md`.
- First small-scale use: `docs/architecture/PILOT_TRIAL_PROTOCOL.md` (proposed).
- Implementation evidence:
  `personal-agent/specs/001-kernel-walking-skeleton/tasks.md`.
- This file: status and next steps only. If it drifts, correct it from the
  sources above.
