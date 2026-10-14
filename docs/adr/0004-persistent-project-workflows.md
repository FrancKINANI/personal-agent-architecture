# ADR 0004 — Persistent project workflows

- **Status:** Accepted provisionally
- **Date:** 2026-10-12

## Context

The first expected value is to support projects over time, beyond an isolated
exchange. This choice fixes the first durable functional domain, not the entire
scope of the personal kernel system. Several specialized agents must be able to
contribute to the same authoritative history, under the kernel's orchestration
and permissions.

## Decision

Model the durable state, steps, decisions, expectations, references and history
of a project. The channel and the agents are adapters/participants and do not
hold authority over the state. The kernel attributes each contribution and
provides authorized projections of the shared history to agents.

## Consequences

The system must handle resumption, cancellation, idempotency, transitions,
backups and conflicts between sessions and between agents. Availability and
recovery objectives will be decided before deployment. Agents may share the
history without sharing an identity or implicit permissions.
