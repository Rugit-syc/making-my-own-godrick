# GODRICK Project Dossier

**Prepared:** 2026-12-31  
**Project:** GODRICK — Rugved's personal AI operator  
**Repository:** current workspace `/home/user/project`  
**Current local HEAD:** `354a1996ce806f2a8da59dea77df601ade83023a`  
**Accepted working baseline:** `bcd4c61769a275ba2f98757728a9133462e273c4` in `docs/audit/session-baseline.md`  
**Jarvis checkpoint history:** latest handoff `#76`; this dossier delivery is recorded there.

This dossier is a self-contained project and continuation record. It summarizes the product vision, newer Venice plan and user diagrams, repository architecture, completed implementation, decisions, source provenance, tests, blockers, and next actions. Code remains in its source files; this file indexes and explains it rather than duplicating all source text or third-party vendor trees.

## 1. Current State at a Glance

- The project is a Windows-first personal AI operator. The current trusted runtime is a small Electron desktop shell under `apps/desktop`; it is not yet the full GODRICK assistant.
- P1c source-audit documentation, P1d-a cleanup/reachability, P1d-b install assertions, and P2b readiness documentation are committed. P1d is marked complete in `docs/roadmap.md`; the ten P1d-b install assertions still wait for a P2b sidecar/configuration.
- P5 added a local OpenAI-shaped stub and recorded the Linux environment. The planned three-assertion Electron smoke runner failed twice before app startup with an X-server/display error and was withdrawn under Rugved's fallback instruction. No process/window/provider-render smoke assertion passed.
- P6 added Ubuntu and Windows CI jobs and pushed that workflow commit to `origin/master`. GitHub run URLs/conclusions could not be fetched because `gh` is unavailable in this environment. No CI pass or Windows result is claimed.
- P7 added a native ordered provider router with health failure counting and cooldown recovery. Its five offline stub tests pass. The adapter is a library layer; GODRICK's main process/renderer does not yet wire a live provider into the UI.
- P8 added third-party provenance inventory and license/NOTICE memos. Two reuse decisions remain open: OpenJarvis NOTICE and OpenUltron's nested Tauri MIT-versus-root-Apache license.
- Local final verification: root typecheck passes; desktop suite reports 40 tests, 30 pass, 10 skip, 0 fail. The ten skips are P1d-b tests awaiting a sidecar binary and configuration.
- No upstream source was copied, modified, built, installed, or executed. No P2b sidecar install occurred. Vendor trees and protected contract/main/preload/bridge files remain untouched.

## 2. Product Vision and Original Requirements

The authoritative user brief is Jarvis entry `#35`, titled `GODRICK — FULL PROJECT MASTER SPECIFICATION`. Preserve it as the product target; do not treat the current shell as evidence that the requested assistant is complete.

### Product identity

GODRICK is intended to be an independent Windows desktop AI operator and the user's main interface. It owns orchestration, UI, memory, instructions, skills, routing, privacy boundaries, approvals, lifecycle, and project state. External models are specialized “brains.” Audited third-party components may be replaceable execution “hands”; they must not define GODRICK's identity or become opaque dependencies.

### User-directed AI workflow

- The original Ideavo workflow assigns DeepSeek to idea discussion, brainstorming, requirements, planning, and architecture.
- Coding starts only after Rugved explicitly says `START`; the original plan assigns GPT Luna to coding after that authorization.
- Current repository implementation work in this history was explicitly authorized by Rugved's `START`/continuation blocks. Do not infer future implementation permission from a finished discussion.
- Preserve per-provider roles, instructions, account boundaries, limits, and context. Do not claim consumer web-account automation is supported or terms-compliant without evidence.

### Cost and authorization

- Target is no-cost use. Do not incur charges, use paid APIs, or silently choose a paid route. Verify any free-tier/API-key fallback before enabling it.
- Require explicit user approval for sensitive capture, microphone use, desktop input, money movement, or other impactful actions.
- Keep actions auditable, cancellable, and stoppable. Do not bypass CAPTCHA, login walls, or provider safeguards.

### Privacy and security

- GODRICK should be the privacy boundary for its own screen/microphone pipeline. Capture must be opt-in, visibly indicated, stoppable, released when disabled, and redacted before any approved external sharing.
- Keep microphone off outside explicitly authorized voice mode. Default output is text; do not speak unnecessarily.
- Do not claim GODRICK can prevent unrelated OS applications from observing the machine. Claims must be limited to GODRICK's own verified data paths.
- Never expose credentials, model keys, tokens, private messages, or other secrets in the UI, logs, or Jarvis handoffs.

### Skills, instructions, and memory

GODRICK should support indexed/composable skills, efficient load/caching behavior, centrally managed user instructions, persistent canonical conversations/task state/traces, and detailed Jarvis handoffs. These are product requirements, not current implementation claims.

### Voice, mobile, screen, and performance

- Voice should activate only via configured wake phrase or push-to-talk; microphone must be off otherwise. Answer in the user's language where supported.
- The user wants Android and iPhone/PWA clients, Tailscale pairing/sync, and screen understanding while restricting what external models receive.
- Fast deterministic/local monitoring should be separated from slower AI reasoning for trading/latency use. Never promise profit, guaranteed timing, or execution independent of network/provider limits.
- The 40 MB idle target and Windows responsiveness require measurements on the actual laptop; source inspection cannot establish them.

## 3. New Venice Plan and User Architecture

The new direction is captured in Venice proposal Jarvis `#59`, compared/qualified in `#60`, documented in `#61`, and corrected against source in `#62`. Rugved later supplied four architecture screenshots on 2026-12-27. These diagrams and Venice notes are a **target design**, not proof of implemented components.

### Diagram components

- Clients: Windows desktop/tray, Android app, and iPhone PWA; pairing/sync via Tailscale.
- Local service: one on-demand Python server on `127.0.0.1`; tray-owned lifecycle manager, intended to stop after three idle minutes.
- Input modes: text/buttons by default; wake-word/push-to-talk optional; WebRTC screen video explicitly deferred to a later phase.
- Browser brain pool: one Chromium process with isolated profiles for ChatGPT, Claude, Grok, and a second ChatGPT account.
- Routing/health: sticky per-thread routing, ordered failover, health/cap/CAPTCHA/cooldown state, and a proposed free API-key fast path/backup.
- Local memory: canonical thread, task state, and trace store.
- Tools: desktop control, files, browser, reminders, calendar, and Gmail.
- Action gate: approval before action, action log, and stop/takeover control.

### Evidence corrections and limits

- The pinned OpenUltron/OpenJarvis source does not contain the complete mobile/Tailscale/Pilot architecture shown in the diagram. `desktop_control.py` is the nearest identified control component; `scan_cmd.py` only detects `tailscaled`.
- “One browser/many isolated profiles,” 40 MB idle, account rotation, sticky routing, and background lifecycle are intended behaviors, not verified runtime facts.
- OpenUltron/OpenJarvis default behavior and processes need source-backed configuration/CI checks. The new install assertions are guarded until a future P2b sidecar/config exists.
- The P7 native router is not a full implementation of browser accounts, account isolation, UI routing, or the diagram's complete pool.

### Phase order history

The earlier revised sequence in Jarvis `#61` was: P0 foundation/Part 4 commit; P1b OpenUltron/OpenJarvis audit; ADRs; P2b tray/lifecycle supervisor; P5a provider interface/mock; P5b one site/account; P5c rotation/key fallback; P4b continuous screen; P6 voice; P3 input; then P7/P8/P9 and P10/P11. Rugved's later continuation blocks inserted P1c/P1d-a/P1d-b/P2b-prep and explicitly ordered this continuation as P5 smoke, P6 CI, P7 router, P8 provenance. These “Part 5–8” labels are the later continuation parts; they do not replace all older product roadmap phase names.

## 4. Repository and Runtime Architecture

### Current shell

- Root workspace was originally an Ideavo Next.js starter. P1d-a pruned it to a desktop-oriented typecheck workspace and removed report-marked unreachable Next starter files.
- Electron package: `apps/desktop/package.json`, Electron `45.7.0`, main entry `src/main.cjs`.
- Main app files include `apps/desktop/src/main.cjs`, `preload.cjs`, `action-contract.cjs`, `capture-contract.cjs`, `capture-coordinator.cjs`, `capture-transform.cjs`, `network-policy.cjs`, `security-boundary.cjs`, `status.cjs`, and renderer files under `apps/desktop/src/renderer/`.
- Existing shell exposes read-only status and consent-gated single-frame capture with crop/manual masking. Tests cover capture stop/invalidation, local renderer/network restrictions, and inert action/capture contracts.
- The current app has no production provider connection, no active voice path, no Android app, no Tailscale pairing, and no real desktop-input dispatcher. Do not describe these as working features.

### P1d-a reachability and workspace

- Resolver: `scripts/reachability.mjs`, Node built-ins and static regex/path parsing.
- Report: `docs/audit/p1d-reachability.md`, baseline scan of 129 files: 63 KEEP, 66 DELETE candidates. 65 tracked candidates were deleted; one ignored, untracked generated `next-env.d.ts` was removed outside the commit.
- Root `package.json` now has only the root `typecheck` script and TypeScript/Node type dev dependencies. Root `tsconfig.json` includes desktop `.cjs` source/tests and maps `@/*` to desktop source. `bun.lock` was updated.
- TypeScript uses `allowJs`; `checkJs` is not enabled. Thus a passing root `tsc` is not a complete semantic type check of every `.cjs`; desktop Node syntax/tests provide the main current JS verification.
- Byte totals recorded in the P1d-a commit: 65 tracked files removed (211,500 old bytes); two new files (35,143 bytes); three modified files from 264,922 old bytes to 1,567 current bytes; net tracked reduction 439,712 bytes.

### P1d-b/P2b install-time contract

- Tests: `apps/desktop/test/p1d-b-install.test.cjs`.
- Register: `docs/audit/p1d-b-register.md`.
- Ten future config assertions cover telemetry/traces off, auto-update off and pinned release, Ollama registered/stopped, empty OmniRoute fallback, native routing/OmniRoute absent, PyPI polling/publish workflow absent, six of eight agents gated, local vision off, Whisper `base.en`/cloud preference/90-second unload, no Vite runtime/prebuilt static frontend, and Android Gemma off/linked-PC/key fallback.
- All ten skip unless `GODRICK_P1D_B_CONFIG` and `GODRICK_SIDECAR_BINARY` point to existing regular files. Tests read config only; they do not execute the binary.

### P5 stub and P7 router code

- `scripts/stub-provider.mjs` serves local POST `/chat/completions`, requires `Authorization: Bearer stub`, and returns an OpenAI-shaped completion containing `stub round-trip ok`.
- `apps/desktop/test/stub-provider.test.cjs` verifies the local stub response.
- `apps/desktop/providers/router.cjs` implements ordered config entries, provider HTTP requests, consecutive failure counting, cooldown skips, and reset on success. It throws typed `NoHealthyProvider` when no entry works.
- `apps/desktop/providers/index.cjs` creates a router from `config.providers`; `apps/desktop/src/provider-adapter.cjs` is a thin entry.
- `apps/desktop/test/provider-router.test.cjs` covers configured order/first healthy, ordered fallback, threshold skip, all-failed typed error, and cooldown recovery, all offline with the local stub or unavailable loopback URLs.
- The router is a library layer. `main.cjs` and renderer do not yet wire a live provider UI/route. No real provider/API key is used.

The current router interface is conceptually:

```js
const router = createProviderRouter({
  providers: [{ id: "local-stub", baseUrl: "http://127.0.0.1:PORT", apiKey: "stub" }],
});
const routed = await router.route({ model: "godrick-stub", messages: [] });
// routed.entry identifies the chosen provider; routed.response holds its completion.
```

The `stub` key and loopback endpoint are test-only. No real key is stored in this dossier.

## 5. Current Third-Party Provenance

Reference inventory: `docs/audit/THIRD_PARTY.md`; source audit: `docs/source-audit-openultron.md`; earlier FreeFall/OpenSky audit: `docs/source-audit.md`; reuse rules: `docs/source-provenance.md`.

| Reference | Current pin/source | License and notice state | Signature/provenance state |
| --- | --- | --- | --- |
| OpenUltron | `ultron-v1.1.0`, `8ee93c965993322ed755903ffefd3825f989a131`, `https://github.com/codeWithNitish01/OpenUltron.git` | Root Apache-2.0; root NOTICE present; nested `frontend/src-tauri/Cargo.toml:6` declares MIT, no nested MIT license found | Lightweight/unsigned tag; commit signature unverified because signer public key unavailable |
| OpenJarvis | `desktop-v1.0.5`, `bb5bd1aaea8c7d962c3d65f4816cfb7022cc4836`, `https://github.com/open-jarvis/OpenJarvis.git` | Root Apache-2.0; no root or nested NOTICE found | Annotated but unsigned tag; commit signature unverified because public key unavailable |
| OpenSky | `5c2ade734129fccf3c625f95fe31f2262b5455cc`, `https://github.com/saadkamal/opensky.git` | MIT per provenance docs; NOTICE was not rechecked | Submodule deliberately uninitialized; signature/source not rechecked |
| FreeFall | Supplied archive SHA-256 `ca488b2ea20a59b98bfa967640b71a05be62c1db9664fefc1bfb7f037b93cbf0`; README identifies `walidboulanouar/freefall` version `0.3.0`; no verified upstream commit | MIT per provenance docs; retain copyright/permission notice in any future substantial copy | Plain tracked tree under `.ideavo/vendor/freefall`, not a gitlink; source not read in the latest continuation |

All references remain audit-only, read-only, not distributed. No upstream code was copied, modified, built, installed, or executed. `.ideavo/vendor/` is immutable. OpenSky remains deliberately uninitialized.

### Two unresolved reuse decisions

1. **OpenJarvis NOTICE:** no root/nested NOTICE in the pin. `docs/audit/openjarvis-notice-draft.md` contains attribution evidenced by OpenUltron's NOTICE; it is explicitly a draft, not an approved/legal-complete NOTICE. Rugved must choose reconstruction/verification or exclude OpenJarvis before any code copy.
2. **OpenUltron nested Tauri license:** root Apache-2.0 conflicts with nested MIT declaration, and no nested MIT file was found. `docs/audit/openultron-license-memo.md` lists all 20 tracked paths under `frontend/src-tauri/`. Rugved must resolve with upstream or exclude that entire package from any copy.

Unsigned tag status is accepted as a recorded risk for audit-only pins, not a blocker for keeping the references. Signed replacement pins or published public keys are the documented risk-removal condition. They do not resolve either license/NOTICE decision.

### Full P1c risk register summary (21 rows)

All rows are recorded with source references, status, and unblock conditions in `docs/source-audit-openultron.md`.

1. OpenUltron/OpenJarvis tags are unsigned/unverified; audit-only pins accepted. To remove risk, use signed replacement pins or published signer keys.
2. OpenJarvis has no root/nested NOTICE. Reconstruct/verify notice or exclude OpenJarvis before any copy.
3. OpenUltron nested Tauri package declares MIT under root Apache-2.0. Resolve with upstream or exclude all nested Tauri paths.
4. `OMNIROUTE_LOCAL_FALLBACK=none` does not disable fallback; empty string disables it, or bypass OmniRoute.
5. `openwakeword` is declared but desktop wake path uses Whisper transcription.
6. OpenUltron defaults `listening=true`; P1d-b expects off.
7. Upstream launcher port defaults: OmniRoute `20128`, API `8000`, HUD/Vite `5173`.
8. Windows per-user Run-key autostart exists in upstream desktop launcher.
9. Local telemetry and traces default on; they are distinct from external analytics.
10. Edge TTS is remote and can receive assistant text.
11. `private_voice=false` is the default and selects Edge TTS before offline voice.
12. CLI version checking can poll PyPI unless opted out.
13. Tauri updater exists but is inactive.
14. No `Pilot` component exists; `desktop_control.py` is the nearest real-input path.
15. No Android app/manifest/Gradle/APK is present at pinned OpenUltron source.
16. No Tailscale pairing/token transport is present; `scan_cmd.py` only detects `tailscaled`.
17. 40 MB idle RAM is unmeasured and cannot be inferred from source.
18. Windows execution/CI result remains unverified.
19. OpenSky is present at its gitlink but deliberately uninitialized, unverified, and outside P1c scope.
20. FreeFall is a plain tracked vendor tree from an archive, read-only and not source-reviewed in the latest continuation.
21. `.gitmodules` section naming differs: OpenSky path-based; OpenUltron/OpenJarvis bare section names. No rename was made.

The broader source audit also leaves the OpenUltron distribution-name/import-package mismatch and transitive dependency/model-license review open; see `docs/source-audit-openultron.md`.

## 6. Full Work Timeline

Summaries below are based on Jarvis entries `#35–#76`; exact per-session details remain in Jarvis.

- **#35 — Master spec, 2026-12-22:** established GODRICK identity, privacy, consent, DeepSeek/Luna split, cost constraints, skills, voice, screen boundary, and explicit START gate.
- **#36–#38:** source acquisition/inventory, detailed FreeFall/OpenSky handoff, phased plan, provenance, and audit-first workflow.
- **#39–#41:** GitHub MCP/private-repo setup/auth blockers and credential exposure correction; credentials were not included in this dossier.
- **#42–#47:** documentation foundation; source audit; local-only Electron shell; inert click/type action contract; inert capture-consent contract. Tests established no real provider/capture/input path.
- **#48–#58:** continuation handoffs; Linux Electron/runtime troubleshooting; stop-during-sampling regression; single-frame capture crop/manual masks; selected OpenSky/FreeFall fixture suites; Windows CI workflow remains without observed Windows result.
- **#59:** Venice proposal for OpenUltron sidecar, OmniRoute/browser-account pool, local context, lifecycle, mobile/Tailscale, and staged features.
- **#60–#62:** compared Venice proposal with original spec; recorded ADRs/source audit, pinned OpenUltron/OpenJarvis as read-only gitlinks, and corrected unsupported signature/fallback/mobile/Pilot claims. OpenSky remained a separate reference.
- **#63:** synthesized prior GODRICK plan and user-provided architecture diagrams into Jarvis.
- **#64–#66:** checkout mismatch/auto-commit ancestry diagnosis. Case A resolved by verifying `072a912` ancestry, exact pins, and initializing only OpenJarvis/OpenUltron. OpenSky stayed uninitialized.
- **#67:** accepted platform auto-commit `bcd4c61769a275ba2f98757728a9133462e273c4` as baseline; it was a direct child of `072a912` with an empty diff.
- **#68 — P1c:** committed source audit/provenance register and baseline record.
- **#69 — P1d-a:** added report-only reachability resolver, pruned root starter workspace, deleted report-marked files, and documented launch blocker.
- **#70 — P1d-b:** added ten guarded install-time configuration assertions/register rows.
- **#71 — P2b-prep:** added readiness checklist with target-laptop/CI evidence slots and two provenance decisions.
- **#72 — P5:** recorded Debian 12/glibc 2.36 environment, downloaded/extracted local runtime packages, added local stub provider. New Electron smoke runner failed twice with `Missing X server or $DISPLAY`, was withdrawn per fallback, and three smoke assertions were not passed.
- **#73 — P6:** pushed Ubuntu/Windows CI workflow. No run URLs/conclusions fetched because GitHub CLI was not installed.
- **#74 — P7:** added native ordered router, health/cooldown behavior, five passing stub-backed tests, and updated P1DB-04.
- **#75 — P8:** added third-party inventory, NOTICE draft, nested Tauri license memo, skipped-test memo, P1d roadmap closure, and final handoff.
- **#76 — Dossier:** recorded creation/delivery of this comprehensive root-level project dossier and verified current HEAD/status.

## 7. Commit Ledger

| Part | Commit | Subject | Main content |
| --- | --- | --- | --- |
| P1c | `66e9c352ab46906eda14715ac355cc794d1c60a8` | `docs(p1c): close source audit, record provenance risks [P1c]` | Baseline; 21-row source/runtime/provenance risk register; accurate unsigned wording; roadmap correction |
| P1d-a | `99ca9d9d086b3e82c31436d25dffccf23b4b8b8f` | `chore(repo): prune unreachable starter files [P1d-a]` | Reachability script/report; root manifest/tsconfig/lock pruning; 65 tracked report candidates deleted |
| P1d-b | `2da8275d05a1eced809bafc768ef6f10ab73fbd8` | `test(p1d-b): add install-time assertions for disabled upstream [P1d-b]` | Ten P2b-gated config assertions and register |
| P2b-prep | `a0f889da7a5e91cde7eff797efa7ac2dd6fd7b9b` | `docs(audit): add P2b readiness checklist [P2b-prep]` | Laptop/CI evidence slots, OpenSky decision, two provenance decisions |
| P5 | `ff7be1caefcbc2cbe10f048e2a7801d3caf8b0b6` | `test(desktop): add stub provider and record sandbox smoke blocker [P5]` | Debian environment record, local stub/test, `.local/` ignore; smoke runner withdrawn after two startup errors |
| P6 | `f482819f8eea062c1bd2963c67a57caa79efb198` | `ci: run typecheck, tests and smoke on ubuntu and windows [P6]` | Ubuntu runtime library/Xvfb workflow and Windows job; pushed to `origin/master` |
| P7 | `ae99cc515fa20d0f9c6a1037e29c14aa86112039` | `feat(desktop): add native provider router with health fallback [P7]` | Ordered native router, adapter entry, health/cooldown tests, P1DB-04 implementation SHA |
| P8 | `feabe556f733dbb53f00ec41f196ad8f4bb16dbe` | `docs(audit): add third-party inventory and provenance memos [P8]` | Third-party inventory, NOTICE/license memos, skipped-test list, P1d roadmap closure |

Current `HEAD` `354a1996ce806f2a8da59dea77df601ade83023a` is a platform auto-commit, direct child of P8 `feabe55...`, with empty diff. Its author/committer is the Ideavo bot. Current root status was clean when checked. Current submodule status:

```text
 bb5bd1aaea8c7d962c3d65f4816cfb7022cc4836 .ideavo/vendor/openjarvis (desktop-v1.0.5)
-5c2ade734129fccf3c625f95fe31f2262b5455cc .ideavo/vendor/opensky
 8ee93c965993322ed755903ffefd3825f989a131 .ideavo/vendor/openultron (ultron-v1.1.0)
```

P6 was explicitly pushed. P7/P8 were still local at the latest recorded handoff; current remote state has not been rechecked. Do not assume they were pushed.

## 8. Files Added or Updated

### Audit and planning

- `docs/audit/session-baseline.md` — accepted baseline and ancestry rule.
- `docs/audit/p1d-reachability.md` — seed graph, inbound refs, hop counts, KEEP/DELETE evidence, and launch record.
- `docs/audit/p1d-b-register.md` — ten P1d-b config contracts; P1DB-04 points to P7 commit.
- `docs/audit/p2b-readiness.md` — evidence checklist and two open provenance decisions.
- `docs/audit/smoke-environment.md` — Debian/glibc/sudo/cache/library path and failed startup record.
- `docs/audit/THIRD_PARTY.md` — four-row external-reference inventory.
- `docs/audit/openjarvis-notice-draft.md` — reconstructable attribution draft and explicit options.
- `docs/audit/openultron-license-memo.md` — exact 20-path nested Tauri scope and resolution options.
- `docs/audit/skipped-tests.md` — exact ten test names and P2b activation conditions.
- `docs/source-audit-openultron.md`, `docs/roadmap.md` — P1c risk register, P1d completion, and updated caveats.

### Code/test changes

- `scripts/reachability.mjs` and `scripts/stub-provider.mjs` — Node-built-in utilities.
- `apps/desktop/providers/router.cjs`, `apps/desktop/providers/index.cjs`, `apps/desktop/src/provider-adapter.cjs` — local ordered provider routing layer.
- Added tests: `apps/desktop/test/p1d-b-install.test.cjs`, `apps/desktop/test/stub-provider.test.cjs`, and `apps/desktop/test/provider-router.test.cjs`.
- `package.json`, `bun.lock`, `tsconfig.json` — root narrowed to desktop typecheck; only root runnable script is typecheck.
- `.github/workflows/quality.yml` — Ubuntu/Windows workflow. P6's Ubuntu install step includes user-requested GTK/ATK/NSS/audio/GBM/Xvfb packages plus `libcups2` and `xauth` found missing locally.
- `.gitignore` — `.local/` explicitly ignored.
- 65 tracked Next starter/config files deleted under P1d-a; one ignored generated `next-env.d.ts` was removed outside the commit. Full path list is in the reachability report and commit diff.

### Protected and unchanged

No edits to `.ideavo/vendor/`. Existing test files were not edited; only new test files were added. No edits to the protected four contract files or `main.cjs`, `preload.cjs`, `bridge.cjs`. No P2b install. The P5 smoke runner was withdrawn; current `apps/desktop/package.json` keeps its earlier smoke command `electron test/electron-smoke.cjs`.

## 9. Test and Verification Ledger

| Checkpoint | Typecheck | Desktop tests |
| --- | --- | --- |
| P1d-a baseline (Part 2.0) | pass | 24 |
| After P1d-a pruning | pass | 24 pass |
| After P1d-b | pass | 34 total: 24 pass, 10 skip |
| After P5 | pass | 35 total: 25 pass, 10 skip |
| After P7/P8/current dossier preparation | pass | 40 total: 30 pass, 10 skip, 0 fail |

No build command was run. The ten skips are expected P1d-b install assertions; they activate only when future sidecar/config paths exist. Passing root `tsc` does not establish semantic type correctness for JavaScript because `checkJs` remains unset/default false.

## 10. Problems Encountered

1. **Checkout moved between sessions.** Platform auto-commits append. Equality against a remembered SHA was the wrong gate. Current rule is ancestry from `docs/audit/session-baseline.md`, plus pin stability. Current `354a199` is a verified empty child of P8.
2. **OpenSky surprise.** A third gitlink exists at the expected SHA but is deliberately uninitialized and outside current audit scope. It was not initialized/read in the latest continuation.
3. **Provenance inaccuracies.** Initial docs had unsupported signed-tag language and incorrect `OMNIROUTE_LOCAL_FALLBACK=none` disable semantics. P1c corrected them and recorded the exact source-level risks.
4. **P1d reachability resolver.** It initially missed renderer assets and package-relative script paths; it was corrected before deletions. Only 65 tracked report-marked files were removed. Root `bun run check` does not exist; desktop test command is `bun run check` from `apps/desktop`.
5. **Electron system libraries.** First launch had `electron: command not found`; the already-locked Electron 45.7.0 package was installed in `apps/desktop`. Retry found `/home/user/project/apps/desktop/node_modules/electron/dist/electron: error while loading shared libraries: libatk-bridge-2.0.so.0: cannot open shared object file: No such file or directory`. Environment is Debian 12, glibc 2.36, UID 1001, and `sudo -n true` works. Sandbox policy forbids `apt-get`, so official Debian packages were fetched directly and extracted into ignored `.local/electron-libs`.
6. **Xvfb/Electron mismatch.** Local `ldd` resolves Electron and Xvfb libraries, and `xvfb-run -a /usr/bin/true` passes. Electron still failed twice before app startup with `Missing X server or $DISPLAY` and `The platform failed to initialize. Exiting.` The new smoke runner was withdrawn. No three smoke assertions passed; root cause remains unresolved.
7. **CI results unavailable.** P6 was pushed, but `gh run list` failed because `gh` is not installed. No run URLs or conclusions were observed. Workflow definitions do not count as Windows evidence.
8. **License decisions unresolved.** No owner decision has closed the OpenJarvis NOTICE or nested Tauri MIT/Apache conflict.

## 11. Remaining Work and Unblock Conditions

### Evidence needed

- Obtain Quality run URL/conclusions for the original `6d2bdc1` and the P6 workflow push `f482819f8eea062c1bd2963c67a57caa79efb198`. In particular, record `windows-desktop` result. `gh` is missing; a user-provided URL/conclusion would unblock reporting.
- On Rugved's target Windows laptop, run the Electron smoke and collect startup log, window/process evidence, and one approved stub/provider round-trip. The local Linux smoke currently has zero of its three assertions passed.
- Record actual idle memory/resource measurement; the 40 MB goal remains unmeasured.
- Paste target-laptop `git submodule status` and record an explicit OpenSky keep-out-of-scope versus separate-audit decision.

### Provenance decisions before reuse

- OpenJarvis: reconstruct/verify required NOTICE, or exclude the pin from any code copy.
- OpenUltron nested Tauri: resolve the MIT/root Apache-2.0 issue with upstream, or exclude all 20 listed Tauri paths from any copy.
- Signed replacement pins/published signer keys can reduce the unsigned/unverified risk; this is not a blocker for audit-only references.

### P2b and later

- Do not install/build/execute OpenUltron or OpenJarvis until scope, provenance, user approval, and target-laptop gates are satisfied.
- Provide P2b config/binary and set `GODRICK_P1D_B_CONFIG` and `GODRICK_SIDECAR_BINARY` only when P2b is authorized; then execute all ten guarded P1d-b assertions.
- Wire the P7 router into an approved runtime/provider configuration only after provider terms, destination disclosure, account security, cost, and data-flow gates are addressed. Current router tests do not prove a live provider integration.
- Keep mobile/Tailscale, voice, continuous screen video, real desktop input, and actual AI account automation marked unimplemented/unverified until separately designed and tested.
- P7/P8 are not known to be pushed. Do not push without explicit direction.

## 12. Safety and Truthfulness Ledger

- No upstream code was copied, modified, built, installed, or executed in this continuation.
- No real provider calls or paid routes occurred. Stub key is literal test-only `stub`.
- OpenJarvis/OpenUltron pins remain exact and clean; OpenSky remains deliberately uninitialized. FreeFall remains a plain archive-derived tree.
- P1d-b config tests are skipped, not passed as runtime configuration assertions.
- P7 router unit tests pass against a local stub; the router is not connected to a user-facing provider flow.
- Linux test results do not prove Windows launch, Windows provider behavior, Windows capture, Windows input, privacy completeness, or under-40-MB idle memory.
- The new P5 smoke assertions never passed. No CI conclusions are known. Do not claim otherwise.

## 13. Useful Commands

From repository root:

```sh
git merge-base --is-ancestor "$(sed -n 's/.*accepted sha: *//p' docs/audit/session-baseline.md | head -1)" HEAD
git submodule status
bun run typecheck
```

From `apps/desktop`:

```sh
bun install --frozen-lockfile
bun run check
bun run smoke
```

`bun run smoke` currently invokes the prior `electron test/electron-smoke.cjs` command; it is not the withdrawn three-assertion P5 harness. On Linux, local extracted libraries remain at `.local/electron-libs`; the P6 CI workflow installs system libraries on its Ubuntu runner. No P2b installation command is authorized by this dossier.

## 14. Source Index

- Original master spec and project checkpoints: Jarvis `#35–#76`.
- Venice proposal and architecture correction: Jarvis `#59–#62` plus user-provided screenshots from 2026-12-27.
- Current phase roadmap: `docs/roadmap.md`.
- Source license/provenance: `docs/source-provenance.md`, `docs/source-audit.md`, `docs/source-audit-openultron.md`, and `docs/audit/THIRD_PARTY.md`.
- Reachability: `scripts/reachability.mjs` and `docs/audit/p1d-reachability.md`.
- P1d-b contract: `apps/desktop/test/p1d-b-install.test.cjs`, `docs/audit/p1d-b-register.md`, `docs/audit/skipped-tests.md`.
- Smoke environment: `docs/audit/smoke-environment.md`.
- P2b readiness: `docs/audit/p2b-readiness.md`.
- P7 provider router: `apps/desktop/providers/router.cjs`, `apps/desktop/providers/index.cjs`, `apps/desktop/src/provider-adapter.cjs`, `apps/desktop/test/provider-router.test.cjs`.
- Local stub: `scripts/stub-provider.mjs`, `apps/desktop/test/stub-provider.test.cjs`.
- CI: `.github/workflows/quality.yml`.

**End state:** P1d/P8 documentation is complete; P2b is not installed. Main open blockers are the two provenance decisions, missing GitHub run evidence, and successful target-laptop smoke/Windows verification.

**Delivery note:** This dossier was created after the P8 commit as an untracked root-level file. No commit was requested for this file. The current platform HEAD remains a verified empty descendant of P8; the working tree now contains this dossier as its single new untracked file.
