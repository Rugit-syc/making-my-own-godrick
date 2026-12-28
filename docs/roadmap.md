# GODRICK Roadmap

## 2026-12-27 plan amendment

Rugved authorized the sidecar plan in Jarvis handoff #61. It replaces the earlier from-scratch engine assumption and supersedes conflicting architecture in #35/#38. Keep the existing Electron application as the trusted shell; do not fork-and-replace it. OpenUltron and OpenJarvis are now pinned as immutable gitlinks at the supplied SHAs. P1c audit rows are filled, but no upstream code is copied into `godrick/`; unsigned pins are a recorded risk, not a blocker for audit-only references. The reuse gate stays closed pending license/NOTICE and missing-component decisions. The exact P0/P1b/ADR/P2b/P5/P4b/P6/P3 order is below.

## Product boundary

Godrick owns identity, UI, routing, memory, privacy boundary, settings, lifecycle, and orchestration. The existing Electron application is the trusted shell and supervisor. OpenUltron is the planned local engine sidecar; OpenJarvis supplies candidate agents, tools, memory, skills, connectors, and evaluations. The engine and brains stay replaceable. Do not fork-and-replace the Electron app or copy upstream code wholesale.

## Working rules

- Follow `AGENTS.md` and the latest Jarvis GODRICK master spec.
- Use the caveman communication skill and Karpathy coding guidelines.
- Keep source references immutable. Record provenance and license obligations for every reused portion.
- Require explicit user permission for sensitive capture or real-money actions. Keep microphone and screen capture off outside authorized modes.
- Prove security and feature claims from source and tests; document unverified limits.
- Post a detailed, self-contained Jarvis handoff after every work session.

## Parts and gates

### Part 0 - Repository foundation

Deliver README, roadmap, source provenance, submodule metadata where needed, and a baseline typecheck workflow. Do not select or build the desktop runtime here.

Acceptance: repo rules and provenance are discoverable; reference sources have explicit treatment; CI runs the current typecheck; no secrets enter Git; no upstream source is modified.

### Part 1 - Source audit and reuse map

Trace Windows capture, input/UI Automation, overlay/IPC, voice, local inference, provider routing, credentials, updates, telemetry, browser control, dependencies, licenses, and tests. `docs/source-audit.md` covers FreeFall/OpenSky. `docs/source-audit-openultron.md` is the new source register for OpenUltron/OpenJarvis. Cite pinned source paths and lines. Classify each candidate as adopt, adapt, or reject. Do not copy code before the audit gate passes.

Acceptance: both audit files record source-backed evidence, test coverage, license/NOTICE obligations, risks, disabled features, and unresolved questions. P1c found unsigned tags, an absent OpenJarvis root NOTICE, and no Android app/Tailscale pairing implementation at the supplied pins. Static inspection is not a security certification.

### Part 2 - Windows app shell and trust boundary

The Electron shell and trust boundary already exist under `apps/desktop`. Add the tray and lifecycle supervisor. The supervisor owns on-demand sidecar start/stop; no sidecar at idle, no auto-start, and no orphan child process. Keep the renderer local-only and preserve strict IPC. Do not install or launch OpenUltron in the current audit/ADR session.

Acceptance: Windows launch, tray, process teardown, IPC, and permissions are tested on the target laptop; idle has only the tray and stays under 40 MB; no capture, microphone, or input starts without user action.

### Part 3 - Controlled desktop input

The strict, frame-bound request contract remains inert. No native dispatcher is added before the revised order reaches P3, after P4b and P6. A future driver must add target identity checks, user takeover, cancellation, approval, key-release cleanup, and password-field refusal, with pointer/focus/race tests on Windows.

### Part 4 - Screen capture and privacy

Implemented single-frame capture remains the contract: visible approval, one sample per approval, Stop invalidation, local preview, optional crop, and up to 32 manual opaque masks. No continuous capture or WebRTC feed is added before Part 4b, after the vertical slice. Screen payloads do not reach a brain in the current slice. No OCR or automatic sensitive-field detection exists. Windows validation remains open.

Acceptance: tests prove no capture before opt-in or after Stop, invalid edits fail closed, masks flatten as opaque pixels, and teardown drops the retained frame. Part 4b needs separate live-stream consent, destination disclosure, rate policy, and Windows tests before any brain receives frames.

### Part 5 - Provider adapters and routing

P5a defines the provider interface and mock. P5b adds one Electron-partitioned account, one site, one turn at a time. P5c adds account health/rotation at turn boundaries and the explicitly no-cost key fallback. Use Electron `BrowserWindow` sessions, not Playwright or another browser. Keep keys out of the renderer; fail closed if a route can charge.

Acceptance: mock routing and error tests; partition isolation; one pool window maximum; teardown on turn/idle; unlisted hosts rejected; no paid route by default. Browser automation is DOM automation, not a supported provider API; disable sites if terms prohibit the use.

### Part 6 - Voice

Start with push-to-talk, local speech where feasible, explicit mic state, stop/release, and silent-by-default behavior. Add wake phrase only after mic lifecycle is proven.

### Part 7 - Jarvis memory bridge

Read latest project context before work and save detailed checkpoints. Keep secrets out of memory; test read/save failures and deduplication.

### Part 8 - Skills and instructions

Add indexed metadata, activation rules, cache invalidation, user instructions, and tested prompt precedence. Track source and license for imported skills.

### Part 9 - Godrick UI

Build original floating companion, popups, approval flow, settings, provider/account controls, skills, voice, memory, and visible privacy indicators. Do not clone reference branding.

### Part 10 - Hardening and Windows packaging

Audit dependencies and egress; document threat model; verify update integrity; build and test least-privilege Windows installer/uninstaller; prevent secret leakage.

### Part 11 - End-to-end vertical slice

Prove user opt-in -> local capture/redaction -> approved route -> validated action -> user takeover/stop -> result -> Jarvis checkpoint. Expand only after Windows tests pass.

## Dependency order

Revised order from Jarvis #61: P0 Part 4 commit/push -> P1b OpenUltron/OpenJarvis audit -> ADRs -> P2b tray + lifecycle supervisor -> P5a provider interface + mock -> P5b one site/one account -> P5c rotation + key fallback -> P4b continuous screen -> P6 voice -> P3 input -> P7/P8/P9 -> P10/P11. Phone follows the vertical slice. Part 1 source/license and Windows gates remain; no source reuse before the source-backed audit.

## Current next action

P1d-a and P1d-b are complete: the desktop workspace is the root typecheck target, unreachable starter files are removed under `docs/audit/p1d-reachability.md`, and ten guarded install assertions are registered in `docs/audit/p1d-b-register.md`. The native provider router was added in P7; its P1d-b item 4 is implemented, while P2b config assertions remain skipped until a sidecar binary/config is supplied. Current local suite: 30 passed, 10 skipped. P2b readiness evidence is listed in `docs/audit/p2b-readiness.md`.

CI parity workflow is pushed in commit `f482819f8eea062c1bd2963c67a57caa79efb198`. Run URLs/conclusions are not available in this sandbox because GitHub CLI is absent; Windows remains unverified. P5 local Electron smoke is also user-pending after two startup failures with `Missing X server or $DISPLAY`; details are in `docs/audit/smoke-environment.md`. No P2b install occurred and no upstream code was copied or executed.
