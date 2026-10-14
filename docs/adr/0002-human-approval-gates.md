# ADR 0002 — Prepare and test, then wait for approval

- **Status:** Accepted provisionally
- **Date:** 2026-10-12

## Context

The agent must be useful and proactive while staying under its owner's control.

## Decision

The agent may scope, prepare and test an evolution or an action. Module
activation, externally effectful actions and any I4 action (including an
irreversible local deletion) require explicit approval bound to an exact revision
or proposal. Silence is not agreement. Operations are classified by impact; the
detailed rules are in [Action impact and approval
rules](../architecture/ACTION_IMPACT_AND_APPROVAL.md). Data classification is
evaluated independently of impact.

## Consequences

The system keeps pending proposals, presents scope and consequences, invalidates
agreement if the parameters change and resumes safely after expiry or failure.
No low-risk exception or permanent approval is implicit. Local preparation
operations may be performed only within a scope already requested or authorized;
no external effect follows from that permission.
