# Initial deployment and model decision profile

## Purpose and status

This document turns the architecture's operational requirements into a
recommended first deployment profile. It does not select a vendor, authorize a
deployment, or claim that a model has passed evaluation. The profile is designed
for one owner, a single local workstation, and a system that can
be moved without changing its domain contracts.

The current workstation is the only host in scope for now. It has a four-thread
Intel Core i7-6600U, 16 GiB RAM, and Intel integrated graphics, with no NVIDIA
GPU. It hosts the kernel and SQLite, but there is no basis to promise
acceptable local-model quality or latency on it. The pilot stays on this
machine; scaling or moving it to a server is a later decision.

## Recommended initial profile

### Host and network boundary

- Run one instance on this owner-controlled Linux workstation. Keep the kernel,
  SQLite database, and primary data on the same host and a local filesystem.
- Bind the development interface to loopback only. Do not expose it to the
  local network, a private overlay, or the public internet during this phase.
- Do not add a server, cloud host, remote identity service, or paid network
  service to the current pilot. Any future move is a separate architecture and
  data-destination decision.
- No high availability, Kubernetes, public reverse proxy, or multi-host SQLite
  is required for the pilot.

This local-only boundary is the initial deployment decision. The workstation's
disk-encryption state and backup destination still need verification before
real D2 data is stored.

### Identity and account recovery

- Keep OpenID Connect as the application identity boundary and map the
  immutable `(issuer, subject)` pair to the kernel's stable `principal_id`.
- Before any use beyond local development, select an identity provider that
  supports MFA, prompt revocation, audit of account changes, and a recovery path
  independent of the application host.
- Do not treat a Tailscale identity header, device identity, email address, or
  possession of a network route as sufficient authorization to approve actions.
- Keep provider selection open until the owner identifies an existing trusted
  identity account or explicitly accepts the operational cost of hosting one.
  Do not build a reusable password system as a substitute for OIDC.

  This does not forbid the localhost bootstrap in
  [ADR 0005](../adr/0005-initial-implementation-profile.md): a one-time owner
  passphrase, stored only as an Argon2id hash, that exists to make the loopback
  interface refuse an unproven caller. It is a local setup gate for one owner,
  not an account store, not a remote credential, and not a reason to defer OIDC.
  Any use beyond local development still requires the provider; adding a second
  account, password reset, or a remote login form would contradict this rule.

- Rotate the local owner passphrase with
  `printf '%s\n%s\n' "$old" "$new" | pad-app owner.rotate --db <path> --session <token>`.
  The acting session survives and every other session is revoked, so open a
  fresh session on each other device afterwards. A failed attempt changes
  nothing.
- If the passphrase is lost and no session is live, recovery is offline: stop
  the CLI, copy the database file, delete the `session` and `principal` rows
  with `sqlite3`, then run `owner.bootstrap`. The owner identifier changes and
  rows written before recovery keep the old one, so this is a last resort, not
  a routine reset.
- Rotation does not reach old backup generations: an old generation and the
  passphrase from its time still authenticate against a restored copy. Take a
  fresh generation after a rotation and keep custody of the previous ones.

- Use the loopback owner interface with
  `pad-web --db <path> [--port 8787] [--ledger <path>] [--ledger-mirror <path>]`,
  then open `http://127.0.0.1:<port>/` in a normal browser tab on the same
  workstation. Do not use an embedded or sandboxed preview: it sends
  `Origin: null`, which is refused with 403 by design, and its opaque origin
  would not carry the `SameSite=Strict` session cookie. The binary binds
  `127.0.0.1` only, takes no host argument and runs in the foreground under the
  owner's account — not root and not as a daemon. Pass the deletion-ledger
  mirror (`--ledger-mirror` or `PAD_LEDGER_MIRROR`); without it the deletion
  page fails closed with 503 and the project survives. The first visit redirects
  to a one-time `/setup` page; afterwards the interface uses the `pad_session`
  cookie (`HttpOnly; SameSite=Strict`, 12 h) and a CSRF token derived from the
  session, with no script and no frontend framework. The server never prints or
  logs the passphrase or session token. A foreign `Host` is 400, a foreign
  `Origin` on POST is 403, and a stale edit is 409.

### Encryption and keys

- Verify that full-disk encryption is enabled on the current workstation and
  that the owner can recover access after reboot. Do not assume it is enabled.
  On the current laptop the root filesystem is a LUKS2 mapping
  (`/dev/mapper/root`) and swap is `zram`, so no swap reaches the disk; a
  reboot-and-recover exercise is still required before real data.
- **Selected backup medium (purchase pending):** a dedicated **USB 3.2 Gen 2
  SSD** from a reputable vendor (for example Samsung T7, Crucial X9/X10,
  SanDisk Extreme), **500 GB to 1 TB**. Capacity is not the constraint: at the
  1 GiB per-generation ceiling, 30 daily generations plus pre-upgrade copies
  stay under 40 GiB. Reliability and write endurance are the reason to prefer
  an SSD over a cheap flash drive. The exact model and serial number belong in
  the Gate 2 evidence record.
- Encrypt the medium with **LUKS2** even though each backup is already sealed
  client-side. The backup passphrase protects the payload; LUKS protects
  filenames, expired generations and anything else on the device, so a lost or
  resold drive does not expose the backup inventory. Keep the LUKS passphrase
  and the backup passphrase distinct, both in the owner's password manager, with
  an offline recovery record.
- Mount the medium on demand at a fixed path (for example
  `/mnt/pad-backup`), never permanently. Layout: `backups/YYYY-MM-DD.padbak`
  plus a `ledger/` mirror, with the mount point restricted to the owner
  (`0700`). Expire generations with `backup.prune --backup <dir> --keep-days 30`
  as a preview, then `--apply`; the newest generation always survives and files
  with another name are never touched.
- Before the first real backup, record the device serial, the LUKS header
  (`cryptsetup luksDump`), the filesystem UUID, the SMART health summary and
  the mount path. Re-check SMART at each quarterly restore exercise.
- Store a recovery copy of backup credentials in an owner-controlled password
  manager and a separately protected offline recovery record. Verify recovery
  before any real D2 data is stored.
- Do not claim secure physical erasure from SQLite or flash storage. Deletion
  removes live logical records, applies the deletion ledger to restores, and
  allows retained snapshots to expire within the declared backup window.

The workstation's encryption state, key custody, backup destination, and
recovery procedure must be checked together; documentation alone does not close
this gate.

### Backup and recovery objectives

- Make a consistent daily backup with `pad-app backup.create`, which takes a
  `VACUUM INTO` snapshot and seals it with the deletion ledger in a
  `PADBAK01` Argon2id/ChaCha20-Poly1305 container, then place that file on a
  target independent of the primary host. No cloud backup is required in this
  phase.
- Retain daily snapshots for 30 days. This is a deliberate bounded retention
  window so deletion has a comprehensible maximum backup lifetime; do not add
  long-lived snapshots without revising deletion promises.
- Target **RPO ≤ 24 hours** and **RTO ≤ 24 hours** for the first personal pilot.
  These are objectives, not proven guarantees, until restoration is timed on
  the selected target.
- Create an additional pre-upgrade backup before schema or host changes.
- Perform and record a full restore exercise at least quarterly and after a
  change to the backup format, encryption, or deletion-ledger protocol.
- Use `scripts/backup-rehearsal.py` for the recorded exercise. It builds a
  synthetic database at a chosen scale, runs the real release binary for
  `backup.create` and `backup.restore`, measures wall time and peak RSS of each
  child, verifies the restored row counts and integrity check, and writes a
  JSON report. The rows are inserted directly, so it proves storage, memory and
  RTO, not command semantics. First local run on 2026-12-09 with 5,000
  workflows, 50,000 tasks and 250,000 events (74.6 MB database): create 1.22 s
  at 291 MiB peak RSS, restore 1.08 s at 222 MiB, all counts identical and the
  backup contained no plaintext title. Repeat the same run on the encrypted SSD
  and at the largest expected dataset before recording Gate 2. RPO is a
  scheduling target and is not measured by this script.
- Replicate the minimal deletion ledger to the protected off-host target before
  local deletion commits. The kernel enforces this: `--ledger-mirror` or
  `PAD_LEDGER_MIRROR` must name the copy on the protected target, every intent is
  published there with an atomic `fsync`ed replace, and a missing or unwritable
  mirror fails the command without purging the local workflow. A restore without
  a ledger at least as recent as the selected snapshot fails closed.
- Keep database snapshots and the deletion ledger on a target distinct from the
  primary host. The selected target is the dedicated encrypted SSD described
  above; its purchase, LUKS setup and verification remain open, so Gate 2 is not
  closed by the selection alone.

### Model routing and capability

- Keep model adapters replaceable. Model names, runtime versions, quantization,
  prompts, and inference settings are deployment configuration and evaluation
  evidence, not durable kernel contracts.
- The default D2 mode is deterministic rendering from authoritative state.
  A local model may be enabled for D2 only after it passes the protocol in
  [`../specs/MODEL_EVALUATION_PROTOCOL.md`](../specs/MODEL_EVALUATION_PROTOCOL.md)
  on the actual host.
- The NVIDIA API Catalog hosted endpoint is the initial test candidate because
  this workstation has no NVIDIA GPU and the owner already has an API key. It is
  for synthetic-data testing only, never real project content. The current
  developer access is for prototyping/research/evaluation, not production, and
  may have limits or change. Do not incur paid usage or buy additional credits
  without the owner's explicit approval; stop when free access or credits run
  out.
- Cloud model routes remain disabled for real project data until the exact
  destination profile and terms are reviewed and explicitly approved. NVIDIA's
  API trial terms prohibit confidential or sensitive inputs and state that
  submitted content may be used during service sessions and for service
  improvement/security monitoring. Synthetic fixtures are therefore required.
- Never lower a workflow's classification to make a model route available.
  Never fall back to a different model or provider silently.
- If no candidate passes, retain deterministic project-state summaries and
  disable generated next-step suggestions for the affected class. Do not lower
  the quality bar or weaken the D2-local rule to make the pilot appear ready.

## Gates that remain owner-specific

| Gate | Evidence required to close it |
|---|---|
| Deployment host and location | Host owner, physical/administrative access, region, storage, and private ingress recorded |
| Local host | Interface bound to loopback; full-disk encryption state verified |
| Identity provider | OIDC issuer, MFA, revocation, and recovery tested before any use beyond local development |
| Encryption and keys | Volume encryption and backup recovery keys tested through a documented restore |
| Backup destination | A separate encrypted target configured; deletion-ledger propagation verified |
| Recovery | Timed restore meets the 24-hour RTO objective; recovered data meets the 24-hour RPO objective |
| Local model | Versioned evaluation passes on the target host with latency and resource results recorded |
| External model route | Per-destination data profile reviewed and explicitly enabled by the owner |

Until the relevant gate is evidenced, the affected capability remains disabled.

## References to verify at implementation time

- [SQLite Online Backup API](https://sqlite.org/backup.html)
- [Tailscale grants and access controls](https://tailscale.com/docs/features/access-control/grants)
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)
- [NVIDIA NIM API Catalog trial terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf)
- [NVIDIA NIM access, development limits, and production distinction](https://docs.api.nvidia.com/nim/docs/product)

Vendor documentation and operational behavior must be rechecked before choosing
the concrete host, identity provider, or backup target.
