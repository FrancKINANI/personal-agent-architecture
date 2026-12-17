# Persistence and recovery

## Purpose

Workflows must survive sessions and restarts without blindly replaying actions.
This contract fixes the expected properties, consistent with the
[workflow contract](../contracts/WORKFLOW_CONTRACT.md). The concrete local
storage adapters (SQLite by default, PostgreSQL optional), transaction protocol,
archive import, deletion ledger and encrypted backup/restore are specified in
[State and persistence](../specs/STATE_AND_PERSISTENCE_SPEC.md) and the
[transaction and recovery protocol](../specs/TRANSACTION_AND_RECOVERY_PROTOCOL.md).

## Durable state

For each workflow, preserve coherently:

- identifier, owner, objective, scope and classification;
- current state and revision;
- tasks, dependencies, preconditions, decisions and necessary references;
- versions of the modules and capabilities involved;
- approvals, their scope, bound parameters and expiry;
- execution events, results, errors and recovery markers;
- idempotency references and reconciliation state of external effects.

Keep only the necessary data, per the policy defined in [ADR
0005](../adr/0005-initial-implementation-profile.md): workflows until owner
deletion, logs 30 days, encrypted daily backups 30 days. Secrets are not copied
into ordinary state or the log.

## Events and transitions

Every retained transition is attributed, timestamped and linked to a previous
revision. Updating the state and recording the corresponding event must be
atomic or unambiguously recoverable. Invalid, concurrent or stale-revision
transitions are refused. Explicit deletion of a workflow purges its events per
the retention policy.

The business format is independent of the storage engine. A complete export uses
the portable format defined by [ADR
0005](../adr/0005-initial-implementation-profile.md): a versioned ZIP archive
with a UTF-8 JSON manifest, structured data and verified attachments. Migrations
between versions are documented and explicit. An import validates the archive
before writing, reports collisions, requires confirmation and never makes
imported sessions, permissions or approvals executable.

Approvals are durable records, but hold only for the exact proposal. A resume
re-checks expiry, identity, policy, module and parameters; it never treats the
mere presence of an old approval as a general right.

## Recovery after interruption

At startup or after a connection loss, the kernel re-reads the authoritative
state and marks interrupted operations as needing reconciliation. For each:

1. determine whether it did not start, is finished or remains uncertain;
2. check the external system's state where possible;
3. reuse the idempotency key if the operation allows it;
4. resume only if authorization, classification and approval remain valid;
5. otherwise ask the user for a decision or leave the workflow waiting.

A non-idempotent operation with an uncertain result is not retried
automatically. The availability of an external verification API cannot be
assumed.

## Backup and restore

Backups cover the state, events and metadata needed for coherent recovery. They
must be protected, versioned, corruption-checked and restorable. A restore
preserves event identifiers or makes the recovery point explicit; it does not
reactivate expired approvals and does not repeat external effects.

Deletion first writes a minimal intent into an independent ledger, durably
synchronized with the backup target. Each backup carries the ledger's sequence
number. A restore applies deletions newer than the restored point before
accepting requests; it fails closed if the required ledger is unavailable. The
ledger contains no workflow text and its receipts follow the backup window.

A restore is followed by reconciliation of workflows and external systems before
any resumption. At-rest disk encryption, client-side backup encryption and the
physical backup target are fixed by ADR 0005 and the local backup container
format, with the physical medium still to verify; replication, multi-host
coherence and geographic separation remain deferred.

## Availability and objectives

High availability and any remote server are deferred; the first profile runs on
the owner's Linux laptop. ADR 0005 fixes daily backups and initial RPO/RTO
objectives of at most 24 hours, to be demonstrated on a separate target before
useful data. As long as the durable state or an action's status is uncertain, the
system prefers a safe stop to a resumption risking a duplicate.
