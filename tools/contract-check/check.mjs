#!/usr/bin/env node
// Contract check: validates the examples in docs/specs/schemas/examples/ against
// docs/specs/schemas/core-contracts.schema.json.
//
// - the schema is first meta-validated against the JSON Schema Draft 2020-12 meta-schema;
// - every example in valid/ must be accepted and match exactly one branch of the root
//   oneOf, which is what makes a canonical document unambiguous;
// - every example in invalid/ must be rejected globally AND rejected by the branch it
//   targets (declared in cases.json), for the error declared there. Without the second
//   condition an example could break for the wrong reason — for instance by matching no
//   branch at all — and still look like a passing test.
//
// Usage: node check.mjs [--report]   (--report prints findings without failing)

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const here = dirname(fileURLToPath(import.meta.url));
const schemaDir = resolve(here, "../../docs/specs/schemas");
const examplesDir = join(schemaDir, "examples");
const reportMode = process.argv.includes("--report");

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const schema = readJson(join(schemaDir, "core-contracts.schema.json"));
const cases = readJson(join(examplesDir, "cases.json"));
const transitions = readJson(join(schemaDir, "state-transitions.json"));
const transitionExamples = readJson(join(examplesDir, "transitions.json"));

// Format assertions are on: `format: date-time` is enforced, not merely annotated.
const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: true });
addFormats(ajv);

const schemaId = schema.$id;
ajv.addSchema(schema);
const validateRoot = ajv.getSchema(schemaId);

const failures = [];
const formatError = (e) =>
  `${e.instancePath || "(root)"} ${e.keyword}` +
  `${e.params ? " " + JSON.stringify(e.params) : ""}` +
  `${e.message ? " — " + e.message : ""}`;

if (!validateRoot) {
  console.error(`Schema ${schemaId} could not be compiled.`);
  process.exit(2);
}

// 2. The state-transition matrix is the machine-readable counterpart of the
// normative prose. Require exact positive coverage of every declared edge and
// reject negative examples that accidentally name an allowed edge.
const edgeKey = ({ machine, from, to }) => `${machine}\0${from}\0${to}`;
const guardKey = (machine, from, to) => `${machine}\0${from}->${to}`;
const allowedEdges = new Set();
const guardsByEdge = new Map();
for (const [machine, spec] of Object.entries(transitions.machines ?? {})) {
  for (const [from, to] of spec.allowed ?? []) {
    if (!spec.states.includes(from) || !spec.states.includes(to)) {
      failures.push(`transition matrix ${machine}: edge ${from} -> ${to} references an undeclared state.`);
      continue;
    }
    const key = edgeKey({ machine, from, to });
    if (allowedEdges.has(key)) failures.push(`transition matrix ${machine}: duplicate edge ${from} -> ${to}.`);
    allowedEdges.add(key);
  }
  for (const [edge, guard] of Object.entries(spec.guards ?? {})) {
    const [from, to] = edge.split("->");
    const key = edgeKey({ machine, from, to });
    if (!allowedEdges.has(key)) failures.push(`transition guard ${machine} ${edge} has no allowed edge.`);
    guardsByEdge.set(guardKey(machine, from, to), guard);
  }
}
const evaluateGuard = (guard, facts = {}) => {
  if (typeof guard === "string") return typeof facts[guard] === "boolean" ? facts[guard] : undefined;
  if (Array.isArray(guard?.all)) {
    const values = guard.all.map((item) => evaluateGuard(item, facts));
    if (values.includes(false)) return false;
    if (values.includes(undefined)) return undefined;
  }
  if (Array.isArray(guard?.any)) {
    const values = guard.any.map((item) => evaluateGuard(item, facts));
    if (values.includes(true)) return true;
    if (values.includes(undefined)) return undefined;
    return false;
  }
  if (guard && Object.hasOwn(guard, "not")) {
    const value = evaluateGuard(guard.not, facts);
    return value === undefined ? undefined : !value;
  }
  return true;
};
const guardSatisfied = (guard, facts = {}) => evaluateGuard(guard, facts) === true;
const validEdges = (transitionExamples.valid ?? []).map(edgeKey);
for (const key of validEdges) {
  if (!allowedEdges.has(key)) failures.push(`valid transition example is not an allowed edge: ${key.replaceAll("\0", " -> ")}.`);
}
for (const example of transitionExamples.valid ?? []) {
  const guard = guardsByEdge.get(guardKey(example.machine, example.from, example.to));
  if (guard !== undefined && !guardSatisfied(guard, example.facts)) {
    failures.push(`valid transition example does not satisfy its guard: ${example.machine} ${example.from} -> ${example.to}.`);
  }
}
for (const edge of allowedEdges) {
  const count = validEdges.filter((example) => example === edge).length;
  if (count !== 1) failures.push(`allowed transition ${edge.replaceAll("\0", " -> ")} has ${count} positive examples; expected exactly one.`);
}
for (const example of transitionExamples.invalid ?? []) {
  const machine = transitions.machines?.[example.machine];
  if (!machine) {
    failures.push(`invalid transition example names unknown machine ${example.machine}.`);
    continue;
  }
  if (!machine.states.includes(example.from) || !machine.states.includes(example.to)) continue;
  const isAllowed = allowedEdges.has(edgeKey(example));
  const guard = guardsByEdge.get(guardKey(example.machine, example.from, example.to));
  if (example.reason === "guard") {
    if (!isAllowed || guard === undefined || guardSatisfied(guard, example.facts)) {
      failures.push(`invalid transition example does not fail its declared guard: ${example.machine} ${example.from} -> ${example.to}.`);
    }
  } else if (isAllowed) {
    failures.push(`invalid transition example is actually an allowed edge: ${example.machine} ${example.from} -> ${example.to}.`);
  }
}
for (const key of guardsByEdge.keys()) {
  const [machine, edge] = key.split("\0");
  if (!(transitionExamples.invalid ?? []).some((example) => example.machine === machine && `${example.from}->${example.to}` === edge && example.reason === "guard")) {
    failures.push(`transition guard ${machine} ${edge} has no negative example.`);
  }
}
for (const machine of Object.keys(transitions.machines ?? {})) {
  if (!(transitionExamples.invalid ?? []).some((example) => example.machine === machine)) {
    failures.push(`no invalid transition example covers machine ${machine}.`);
  }
}

// 1. Is the schema document itself a valid Draft 2020-12 schema?
try {
  if (ajv.validateSchema(schema, true) === false) {
    failures.push(`schema meta-validation: ${JSON.stringify(ajv.errors)}`);
  }
} catch (err) {
  failures.push(`schema meta-validation: ${err.message}`);
}

// 2. One validator per canonical root document.
const rootRefs = schema.oneOf.map((b) => b.$ref.split("/").pop());
const branchValidators = new Map();
for (const name of rootRefs) {
  const v = ajv.getSchema(`${schemaId}#/$defs/${name}`);
  if (!v) failures.push(`root branch missing from the schema: ${name}`);
  else branchValidators.set(name, v);
}

const listJson = (dir) =>
  readdirSync(join(examplesDir, dir))
    .filter((f) => f.endsWith(".json"))
    .sort();

const matchingBranches = (instance) =>
  [...branchValidators].filter(([, v]) => v(instance)).map(([name]) => name);

let checked = 0;
const report = [];

// 3. Valid examples.
for (const file of listJson("valid")) {
  const instance = readJson(join(examplesDir, "valid", file));
  checked += 1;
  if (!validateRoot(instance)) {
    failures.push(
      `valid/${file} was rejected:\n    ` + (validateRoot.errors ?? []).map(formatError).join("\n    "),
    );
    continue;
  }
  const matched = matchingBranches(instance);
  if (matched.length !== 1) {
    failures.push(
      `valid/${file} matches ${matched.length} root branch(es) ` +
        `(${matched.join(", ") || "none"}): the oneOf does not identify a single document.`,
    );
  }
}

// 4. Invalid examples.
for (const file of listJson("invalid")) {
  const instance = readJson(join(examplesDir, "invalid", file));
  const spec = cases.invalid?.[file];
  const target = spec?.def ? branchValidators.get(spec.def) : undefined;
  const acceptedByRoot = validateRoot(instance);
  const rootErrors = validateRoot.errors ?? [];
  const targetAccepted = target ? target(instance) : undefined;
  const targetErrors = target ? (target.errors ?? []) : rootErrors;
  checked += 1;

  if (reportMode) {
    report.push(
      `${file}\n` +
        `      target branch: ${spec?.def ?? "(none)"}\n` +
        `      rejected globally: ${!acceptedByRoot}\n` +
        `      rejected by target branch: ${
          spec?.def ? (targetAccepted ? "NO (problem)" : "yes") : "not applicable"
        }\n` +
        (spec?.def ? targetErrors : rootErrors)
          .slice(0, 6)
          .map((e) => `      · ${formatError(e)}`)
          .join("\n"),
    );
    continue;
  }

  if (!spec) {
    failures.push(`invalid/${file}: no matching entry in cases.json.`);
    continue;
  }
  if (acceptedByRoot) {
    failures.push(`invalid/${file} was accepted but must be rejected.`);
    continue;
  }

  if (!spec.def) {
    const matched = matchingBranches(instance);
    if (matched.length !== 0) {
      failures.push(
        `invalid/${file} matches ${matched.length} branch(es) (${matched.join(", ")}) but must target none.`,
      );
    }
    continue;
  }

  if (!target) {
    failures.push(`invalid/${file}: unknown target branch ${spec.def}.`);
    continue;
  }
  if (targetAccepted) {
    failures.push(
      `invalid/${file} is accepted by its declared branch ${spec.def}: the example does not fail the intended constraint.`,
    );
    continue;
  }
  for (const want of spec.expect) {
    const found = targetErrors.some(
      (e) => e.instancePath === want.instancePath && e.keyword === want.keyword,
    );
    if (!found) {
      failures.push(
        `invalid/${file}: expected error missing ${want.instancePath || "(root)"} ${want.keyword}\n` +
          `    errors reported by ${spec.def}:\n    ` +
          (targetErrors.map(formatError).join("\n    ") || "(none)"),
      );
    }
  }
}

if (reportMode) {
  console.log(report.join("\n"));
  console.log(`\n${checked} examples inspected (report mode, no failure counted).`);
  process.exit(0);
}

const validCount = listJson("valid").length;
const invalidCount = listJson("invalid").length;
if (failures.length > 0) {
  console.error(`FAILED — ${failures.length} problem(s) across ${checked} examples:\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(
  `OK — schema meta-validated as Draft 2020-12, ${validCount} valid examples accepted ` +
    `(each a single root document), ${invalidCount} invalid examples rejected ` +
    `for the reason declared in cases.json; ${validEdges.length} allowed transition edges covered ` +
    `and ${(transitionExamples.invalid ?? []).length} forbidden transition examples rejected.`,
);
