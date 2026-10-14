# Module taxonomy and dependencies

## Four learning building blocks

1. **Knowledge**: facts, concepts and references with provenance, date,
   confidence and limits.
2. **Tools**: bounded operations with inputs/outputs, effects and known errors.
3. **Procedures**: steps and decisions with preconditions, breakpoints and
   expected result.
4. **Tests**: evaluations of knowledge, tools, procedures and regressions.

A module may compose these building blocks, but distinguishes them to ease
update, audit and removal. A knowledge corpus alone confers no capability to
act.

## Functional categories

- **Domain**: project management, research or personal finance.
- **Connector**: interface to an external source or service.
- **Procedural**: cross-cutting working methods.
- **Evaluation**: test sets and quality criteria.
- **Adapter**: user channel or model provider, peripheral to the kernel.

## Dependency graph

Dependencies form a directed, versioned graph with no cycle at activation time.
Each link states its nature (`requires`, `optional`, `conflicts`), version range,
permissions (none by default) and behavior in absence. The kernel resolves and
locks the effective versions.

A module cannot add a dependency or permission during a workflow. Any change to
the graph implies a new evaluation and, if risk or capability changes, a new
approval. Private states are not an API. Cycles, absent versions and
incompatibilities block activation; removing a dependency cleanly blocks its
dependents.
