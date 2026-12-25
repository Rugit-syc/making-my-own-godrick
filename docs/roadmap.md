# GODRICK Roadmap

## Product boundary

Build an independent Windows desktop assistant. Godrick owns the operator experience, routing, memory, skills, privacy boundary, and controlled actions. AI providers are replaceable brains; native desktop components are controlled hands. Do not treat either reference application as the product or copy it wholesale.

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

Trace Windows capture, input/UI Automation, overlay/IPC, voice, local inference, provider routing, credentials, updates, telemetry, browser control, dependencies, licenses, and tests. Cite paths and lines. Classify each candidate as copy, adapt, rewrite, or reject. Do not copy code before the audit gate passes.

Acceptance: `docs/source-audit.md` records evidence, test coverage, license obligations, risks, and unresolved questions. Static inspection is not a security certification.

### Part 2 - Windows app shell and trust boundary

Choose Electron or an alternative only after an architecture decision record. Establish a main-process authority, sandboxed renderer, strict IPC, local navigation policy, lifecycle cleanup, and visible permission controls.

Acceptance: a Windows launch and IPC boundary are tested; no screen, microphone, or input permission is active without user action.

### Part 3 - Controlled desktop input

The first slice defines a strict, frame-bound request contract only (`apps/desktop/src/action-contract.cjs`). It has no native dispatcher and never marks a request executable. Part 3's contract slice is complete; the Windows executor remains blocked on Part 1's source/license gate and Windows verification. A future driver must add target identity checks, user takeover, cancellation, approval, key-release cleanup, and password-field refusal, with pointer/focus/race tests on Windows.

### Part 4 - Screen capture and privacy

Implemented a consent-gated single-frame path: `capture-contract.cjs` (off/pending/approved), `capture-coordinator.cjs` (approval, thumbnail-free listing, one 1280x720 sample per approval, generation checks so Stop discards in-flight work), trusted-frame IPC, and a local preview UI. The user can select a crop and draw up to 32 opaque manual masks. The main process validates bounds and review confirmation, flattens edits to PNG, and drops its retained raw image after successful transform or Stop. Raw pixels remain visible locally while the user reviews the frame. There is no OCR or automatic sensitive-field detection, no disk write, log, provider route, or model forwarding. Windows validation remains open. Do not add continuous capture or model forwarding without a new ADR.

Acceptance: tests prove no capture before opt-in or after stop, invalid edits fail closed, manual masks flatten as opaque pixels, and future model payload contains only approved redacted context. Automated sensitive-field detection is not implemented.

### Part 5 - Provider adapters and routing

Add mock/local provider paths first, capability and cost metadata, context-preserving routing/fallback, and secret-safe credentials. Keep DeepSeek discussion-only and GPT Luna coding-only behind Rugved's explicit `START` instruction.

Acceptance: deterministic routing and failure tests; no paid provider call by default.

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

Part 0 precedes Part 1. Part 1 gates upstream reuse and live desktop capabilities. Contract-only Parts 3-4 may proceed without upstream code, but stay inert and unconnected. The Part 2 shell is provisional because it has no upstream code or provider route. Any native input or capture backend requires the audit gate and Windows tests first. Parts 5-11 follow the dependencies above.

## Current next action

Part 3's request contract is complete but has no dispatcher. Part 4 has a consent-gated single-frame local capture path, crop, and user-drawn masks; automatic detection and Windows validation remain open. Part 1 audit remains open; the provisional Electron shell still needs Windows smoke evidence. Keep Part 3 inert and do not forward captured frames until those gates close.
