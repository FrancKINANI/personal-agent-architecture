# Architecture diagrams

Four generated diagrams, each a standalone HTML file that opens with no server
and no network. Their JSON sources live in [`src/`](src/); the sources are the
authored artifact and the HTML is reproducible from them.

Every node, edge and table cites a file and a line range in a repository at a
pinned revision, so a fact shown here can be checked at its source.

**Pinned snapshots:** the revisions in the table below predate the later
deterministic work. `archive.import` is now implemented, migrations `0005` and
`0006` add the approval, principal and session tables, and `pad-web` adds the
loopback owner interface. Statements in a diagram or its card about what was
missing at its pinned revision describe that revision only; the current surface
is in [System specification](../specs/SYSTEM_SPEC.md) and [Implementation
status](../architecture/IMPLEMENTATION_STATUS.md).

| File | Type | Question it answers | Evidence |
|---|---|---|---|
| [project-lifecycle.html](project-lifecycle.html) | lifecycle | Which project statuses exist, which transition is guarded, and how deletion is gated | documentation at `8406afc` |
| [command-path.html](command-path.html) | sequence | How one command travels from `pad-app` to a single commit, and where it is refused | code at `fff7eae` |
| [archive-roundtrip.html](archive-roundtrip.html) | workflow | What `archive.create` writes, what `archive.inspect` verifies, and what is missing | code at `fff7eae` |
| [persistence-erd.html](persistence-erd.html) | entity-relationship | The ten physical tables, their columns, and the three declared foreign keys | code at `06a53ee` |

## What each diagram is careful about

- **Project lifecycle.** The canonical transition matrix is drawn in full, with
  the completion guard named. Deletion is not a status: it is a destructive
  path from any retained status behind a single-use approval. Three of those
  purge exits (waiting, blocked, cancelled) are omitted from the drawing to keep
  it legible; the card states that they exist.
- **Command path.** The adapter applies no policy: validation, origin and
  ownership are decided in the kernel, before the transaction begins. The
  diagram shows the one place where the state change, its event and the
  idempotency row share a commit.
- **Archive round trip.** Creation reads one consistent snapshot and writes one
  container; verification derives every fact from the bytes. At the pinned
  revision import was not implemented and the drawing says so rather than
  implying a round trip; `archive.import` has since been added and is specified
  in the system specification.
- **Persistence.** Every column at the pinned revision is shown with its SQL
  type. `task` and `decision` declare a foreign key to `workflow`, and `session`
  to `principal`; the identifiers that must outlive a purge carry none, and the
  type string says so. Migrations `0005_approval` and `0006_identity` extended
  the schema after this snapshot.

## Reproducing an artifact

The diagrams are produced with [Archify](https://github.com/tt-a1i/archify).
Browser evidence requires a Chromium-family browser; point `ARCHIFY_CHROME` at
it when the automatic lookup fails.

```bash
# The lifecycle source cites the documentation repository itself.
archify finalize lifecycle docs/diagrams/src/project-lifecycle.json \
  docs/diagrams/project-lifecycle.html --repo-root . --quality showcase

# The other three cite the code repository, checked out beside this one.
archify finalize sequence docs/diagrams/src/command-path.json \
  docs/diagrams/command-path.html --repo-root ../personal-agent --quality showcase
archify finalize workflow docs/diagrams/src/archive-roundtrip.json \
  docs/diagrams/archive-roundtrip.html --repo-root ../personal-agent --quality showcase
archify finalize erd docs/diagrams/src/persistence-erd.json \
  docs/diagrams/persistence-erd.html --repo-root ../personal-agent --quality standard
```

The ERD keeps the `standard` profile because complete field visibility matters
more than showcase composition for an 81-column schema. All four pass the
validate, deliver, artifact and browser gates, and each renders byte-identically
from its committed source.

## Scope

These diagrams describe the design and the kernel at the pinned revisions; see
the snapshot note above for what changed since. They are not a security
statement: the current implementation authenticates one local owner with an
Argon2id passphrase and opaque sessions behind the loopback `pad-web` interface
or the CLI, but has no agent runtime, no remote identity, and no in-application
passphrase recovery, and its PostgreSQL adapter refuses non-loopback hosts
because it has no TLS and no session store. See the [readiness
status](../architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md#readiness-status)
before relying on any of it for real data.
