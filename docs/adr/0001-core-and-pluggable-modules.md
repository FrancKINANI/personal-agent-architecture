# ADR 0001 — Minimal kernel and pluggable modules

- **Status:** Accepted provisionally
- **Date:** 2026-10-12

## Context

The system must stay personal and acquire domains without turning the kernel
into a monolith of knowledge. It is not a single agent: it may host several
specialized agents and capabilities under the common governance of the kernel.
The inspiration is the principle of a central kernel and extensible interfaces.

## Decision

Keep in the kernel the source of truth, identity, governance, permissions,
classification/routing, shared state, approvals, capability lifecycle and audit.
Several agent profiles may consult a limited projection of the same authoritative
history; each contribution stays attributed and each mutation passes through the
kernel. Compose knowledge, tools, procedures, agents and evaluations into
versioned packages respecting contracts. The agent runtime and the model propose
operations but acquire no authority by their presence in a package.

## Consequences

Capabilities and agents evolve independently. Contracts, compatibility,
provenance, permissions, isolation, evaluation, history attribution and
migration become essential. The kernel is a central logical authority, not
necessarily a single block of code or a distributed service from the start. The
Linux inspiration imposes neither native kernel code nor a particular process
model.
