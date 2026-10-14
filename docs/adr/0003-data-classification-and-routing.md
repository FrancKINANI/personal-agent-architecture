# ADR 0003 — Data classification and conditional routing

- **Status:** Accepted provisionally
- **Date:** 2026-10-12

## Context

Personal data may require different handling and providers. A VPS or models must
not erase this distinction.

## Decision

Classify data and context before routing, per the classes D0 (public), D1
(personal), D2 (sensitive), D3 (secret) and unknown. Composed data inherits the
most restrictive class; a reformulation does not reduce the class. The kernel
selects only destinations whose profile authorizes the class and purpose,
according to the retention and constraints of the module. Secrets are never
transmitted to models or modules; a dedicated broker may use them without
revealing their value. If the class or the destination is unknown, or no
conformant route exists, the kernel refuses the transfer and explains the block.
See [the classification and routing rules](../architecture/DATA_CLASSIFICATION_AND_ROUTING.md).

## Consequences

Providers, destination profiles, regions, retention durations and
declassification criteria remain to be defined before implementation. Modules
declare their handling, but the kernel alone decides their admissibility.
