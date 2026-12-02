# Architecture diagrams

Four generated diagrams, each a standalone HTML file that opens with no server
and no network. Their JSON sources live in [`src/`](src/); the sources are the
authored artifact and the HTML is reproducible from them.

Every node, edge and table cites a file and a line range in a repository at a
pinned revision, so a fact shown here can be checked at its source.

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
  container; verification derives every fact from the bytes. Import is not
  implemented, and the drawing says so rather than implying a round trip.
- **Persistence.** Every column is shown with its SQL type. `task` and
  `decision` declare a foreign key to `workflow`, and `session` to `principal`;
  the identifiers that must outlive a purge carry none, and the type string says
  so. The identity tables are drawn with the rest because the schema, not a
  convention, is what allows one owner.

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

These diagrams describe the design and the implemented kernel at the pinned
revisions. They are not a security statement: the current implementation
authenticates one local owner with a passphrase and opaque sessions, but has no
agent runtime, no remote identity, and no passphrase recovery, and its
PostgreSQL adapter refuses non-loopback hosts because it has no TLS. See the
[readiness status](../architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md#readiness-status)
before relying on any of it for real data.
