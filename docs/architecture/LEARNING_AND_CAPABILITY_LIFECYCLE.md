# Learning and capability lifecycle

"Learning" means enriching a capability by assembling or updating knowledge,
tools, procedures and tests. It does not mean the system modifies its kernel,
permissions or objectives without control.

## Steps

1. **Trigger**: a user request or a suggestion tied to their interests. A
   suggestion starts no external action.
2. **Scoping**: objective, domain, sources, data and risk.
3. **Preparation**: isolated revision, provenance, dependencies and minimal
   capabilities requested.
4. **Evaluation**: tests, adversarial cases and regressions in a controlled
   environment; explicit gaps and uncertainties.
5. **Report**: differences, evidence, limits, permissions and possible effects.
6. **Approval**: human agreement bound to that revision and scope. Silence or
   refusal = inactive.
7. **Activation**: revalidation of integrity, compatibility, policy and approval
   by the kernel.
8. **Monitoring**: track errors and results; suspend if an invariant is violated.
9. **Rollback**: restore a known version while preserving audit and workflow
   state.

The agent may spot a need and propose a module, explaining why, the data/sources
used and the permissions. It may prepare and evaluate; it publishes, buys, sends
and activates nothing without approval.

## Minimal promotion

Sufficient provenance; locked dependencies; passed evaluations per declared
thresholds; compliant permissions; residual risks communicated; approval bound
to the exact revision. Per-domain thresholds remain to be decided before
implementation.
