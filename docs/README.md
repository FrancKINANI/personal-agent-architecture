# Documentation map

This directory describes the system's goals, architecture, contracts, and
implementation requirements. Use this map to find the current source of truth
and avoid reopening decisions that have already been recorded.

## Read in this order

To continue the implementation, start with the
[implementation status and handoff](architecture/IMPLEMENTATION_STATUS.md): it
records what is done, how it was proven, and the next gates. Then read the
design documents below.

1. [Product scope and pilot](architecture/PROJECT_SCOPE_AND_PILOT.md) — who the
   system serves, first workflow, and what the pilot excludes.
2. [Pilot trial protocol](architecture/PILOT_TRIAL_PROTOCOL.md) — proposed
   single-use trial for conversation capture and delayed resumption.
3. [Architecture overview](architecture/OVERVIEW.md) — components and request
   path.
4. [Core and modules](architecture/CORE_AND_MODULES.md) — authority boundaries.
5. [Agent runtime and harness](architecture/AGENT_RUNTIME_AND_HARNESS.md) —
   model loop, tool mediation, delegation and runtime limits.
6. [ADR roadmap](architecture/ADR_ROADMAP.md) — proposed decision sequence for
   plugins, agents, tools, models, and evaluation.
7. [Decision register](architecture/DECISION_REGISTER.md) — accepted choices
   and remaining decisions.
8. [First implementation profile](architecture/FIRST_IMPLEMENTATION_PROFILE.md)
   — local identity, workflow, persistence, and operational defaults.
9. [Long-term roadmap](../ROADMAP.md) — evolution over 1, 5, and 10 years.
10. [Limitations and open questions](architecture/LIMITATIONS_AND_OPEN_QUESTIONS.md)
   — gaps by the phase at which they must be closed.
11. [Implementation specifications](specs/README.md) — normative behavior,
   schemas, security, persistence, and release gates.
12. [Contracts](contracts/CONFORMANCE.md) — conformance requirements for the
   kernel and capability modules.
13. [Threat model](THREAT_MODEL.md) — assets, boundaries, threats, and controls.
14. [Architecture decisions](adr/) — rationale and history for accepted choices.

## Document roles

| Folder/file | Authority |
|---|---|
| `architecture/` | Intent, system boundaries, tradeoffs, status, and evolution |
| `contracts/` | Cross-component compatibility and conformance promises |
| `specs/` | Normative behavior the implementation must satisfy |
| `specs/schemas/` | Machine-readable message and transition contracts plus examples |
| `adr/` | Why a durable or operational decision was accepted, rejected, or deferred |
| `THREAT_MODEL.md` | Security assets, attackers, threat scenarios, and assumptions |
| `../ROADMAP.md` | Ordered outcomes and gates across project horizons |

If documents disagree, update the normative specification and its ADR or
decision-register entry in the same change. Do not rely on a summary paragraph
to override a contract.

## Status vocabulary

- **Accepted:** a decision is the current design baseline; it can be revised
  only by updating its source document and rationale.
- **Open before implementation:** the decision blocks the next implementation
  slice until it is resolved or explicitly bounded.
- **Open before feature:** the decision blocks only the named later feature.
- **Validate before pilot:** the design exists but needs evidence on the actual
  machine or through a restore/security/evaluation exercise.
- **Deferred:** intentionally out of scope until a stated trigger or owner need
  appears.

## Current project state

The repository remains documentation-first in its governance: contracts and
specifications define the implementation, and there is no deployment or remote
service. The code lives in the sibling repository `personal-agent`; its
deterministic kernel foundation, local identity, archive import, deletion
ledger, encrypted backup/restore and loopback-only `pad-web` interface are
implemented, but the system is not pilot-ready and must not be used with real
project data until gate 2's physical backup and deletion-ledger medium and
production-size restore evidence are recorded. The first environment is the
owner's current Linux laptop, with local-only access and SQLite. NVIDIA NIM is
a synthetic-data evaluation candidate only; there is no production model route
and no paid use in the current profile. See the
[decision register](architecture/DECISION_REGISTER.md) and
[roadmap](../ROADMAP.md) for the current boundaries.
