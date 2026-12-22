# FreeFall and OpenSky Source Audit

## Scope and evidence limits

This is a source-level Part 1 audit of the two supplied references. It maps candidate components for GODRICK; it does not authorize copying, establish runtime behavior, or certify either project as secure. The audit inspected selected implementation, documentation, and test paths. No upstream tests, builds, desktop apps, model servers, provider calls, microphones, or input actions were run.

Use this with `docs/source-provenance.md`, the GODRICK master spec in Jarvis, and the detailed handoff in Jarvis entry `#37`. The code belongs to different architectures. Do not merge both full applications or reuse their branding.

## Source snapshots

| Source | Snapshot | License | Local repository state |
| --- | --- | --- | --- |
| FreeFall | User ZIP `freefall-main_1_.zip`, SHA-256 `ca488b2ea20a59b98bfa967640b71a05be62c1db9664fefc1bfb7f037b93cbf0`; README identifies `walidboulanouar/freefall`, version 0.3.0; no verified source commit | MIT; retain notice for substantial copied portions | 770 regular files are already tracked under `.ideavo/vendor/freefall`; do not modify or remove them incidentally |
| OpenSky | `saadkamal/opensky`, commit `5c2ade734129fccf3c625f95fe31f2262b5455cc`, package version 0.9.9 | MIT; retain notice for substantial copied portions | Parent index has a gitlink at `.ideavo/vendor/opensky`; `.gitmodules` maps upstream URL. Local submodule status was uninitialized (`-`) at audit time |

Project MIT notices do not cover third-party dependencies, bundled binaries, or model weights. Review their licenses independently before distribution.

## Architecture summary

| Reference | Main architecture | Windows capability | GODRICK fit |
| --- | --- | --- | --- |
| FreeFall | Python brain, Rust clients, macOS Swift UI; JSON-schema WebSocket between brain and client (`.ideavo/vendor/freefall/protocol/README.md:3-7`) | Rust client has capture, input, and UI Automation backends, but is headless and refuses Drive mode because it lacks a consent UI (`clients/windows/README.md:1-10,70-74`) | Useful native safety and capture patterns; not a complete Windows desktop product |
| OpenSky | Electron main process, isolated renderer/preload, local native bindings, helper processes | Windows overlay, capture, Koffi input, UI Automation, local Whisper/model services, and packaging | Better shell/UI candidate if Part 2 selects Electron; not a drop-in GODRICK app and not compliant with GODRICK privacy defaults as-is |

No architecture is selected yet. Avoid duplicating native input or capture backends. Part 2 must choose one authority for each capability and document the boundary in an ADR.

## Feature audit and disposition

### Windows screen capture and OCR

- FreeFall Windows capture uses Windows Graphics Capture and D3D11 through `clients/windows/src/win/capture.rs`; each `Stream` starts a capture session (`:129-150`), reads newest frames and reuses the prior frame if Windows emits no change (`:153-201`), and closes session/frame pool on drop (`:205-209`). Private capture and process binding are described in `clients/windows/src/win/capture.rs:389-446` and `clients/windows/src/winlist.rs`; verify those exact paths again before any port.
- Its CLI captures the primary monitor by default. Private mode binds one process instance and remains on its startup monitor (`clients/windows/README.md:13-27,81-86`). A Windows capture border is visible during the run (`:17-18`).
- OpenSky uses Electron `desktopCapturer.getSources` in `app/main.js:420-435,1513-1534`; capture dispatch is in `app/main.js:1825-1849`. Its screen sampler scales and encodes overview/detail images in `app/screen-sample.js:28-53`. OCR uses bundled Tesseract WASM through `app/label-worker.js:43-66`; the worker lifecycle is in `:98-120`. Project security docs say OCR markers suggest a location and cannot authorize clicks (`SECURITY.md:168`).
- OpenSky `SECURITY.md:110-116` describes screen selection and window-only restrictions, while warning that window-only is not OS isolation. Its docs also explain that selected providers can receive screenshots/audio (`:26-45`).
- **Disposition:** adapt one capture service's cancellation, frame sizing, target binding, and local OCR patterns after the runtime choice. Do not combine FreeFall WinRT and Electron capture. GODRICK needs a stricter opt-in/stop/redaction/payload-review boundary than either implementation provides by default. Verify actual frame release and screen lifecycle on Windows.
- **Evidence gap:** no Windows capture runtime or OCR quality test ran. FreeFall's Windows E2E is gated by `FREEFALL_WINDOWS_E2E=1` (`clients/windows/tests/e2e_windows.rs:32-38`); OpenSky pixel tests cover math, not actual capture/OCR.

### Windows input, UI Automation, approval, and takeover

- FreeFall's Windows input uses `PostMessageW` in the background lane after target ownership checks (`clients/windows/src/win/input.rs:86-146`) and `SendInput` in Drive (`:148-179,212-294`). Its Windows UIA adapter omits password values and password descendants (`clients/windows/src/uia.rs:101-108,162-183`). Low-level hooks distinguish tagged agent events from user events; loss of the hook thread emits fail-safe stop events (`clients/windows/src/hooks.rs:49-69,103-167`).
- FreeFall Windows README says Drive is refused today because the binary has no consent UI (`clients/windows/README.md:70-74`). It also documents an elevated-window hook limitation (`:65-68`). These are important usability/security gaps, not details to inherit silently.
- OpenSky's Windows primitive bindings are in `app/native.js:125-188` (`user32.dll`, `SetCursorPos`, `mouse_event`, `SendInput`). Coordinate encoding and bounds checks are in `app/input-guard.js:92-118`; foreground rechecks and per-character takeover checks are in `:158-197`. Pointer borrow/restore logic is in `app/pointer.js:7-65`.
- OpenSky's PowerShell/.NET UIA helper and adapter are in `app/controls/windows.js:5-9,103-170,173-223,373-460`. It excludes password/edit values and checks foreground/target identity. Action review is separated from the command bar in `app/controls/review.js:151-193,258-259`; main-side action/observation binding is in `app/controls/guard.js:511-616`.
- Tests present: FreeFall `clients/windows/src/hooks.rs:103-167`, `clients/windows/src/uia.rs:325-360,484-622`, `tests/test_windows_input.py`, and gated `clients/windows/tests/e2e_windows.rs:184-370`; OpenSky `test/input-guard.test.js`, `test/pointer.test.js`, `test/approval.test.js`, `test/windows-handover.test.js`, `test/windows-controls.test.js`, and `test/windows-readback.test.js`. None ran here.
- **Disposition:** adapt guard invariants and test cases, but select one native dispatch/UIA implementation after architecture review. Rewrite approvals and consent for GODRICK. No source evidence proves race-free input; stale-target and OS focus races remain.

### Protocol, process ownership, and IPC

- FreeFall's wire contract is JSON Schema over one loopback WebSocket session at `ws://127.0.0.1:8765/v1/session`; text envelopes and binary media are described at `protocol/README.md:3-7`. Unknown fields are rejected (`:22-23`). Protocol tests are listed at `:25-34`. Windows `session.create` identifies the platform and dry-run is the default (`:44-62`).
- FreeFall has owner-token/nonce HMAC logic in `clients/windows/src/brain.rs:37-58,207-255` and documents handshake behavior in `clients/windows/README.md:140-178`. The tested launcher behavior at `clients/windows/src/brain.rs:313-345` is not an adversarial handshake test; a hand-started brain is described as unverified. Do not treat the documented auth claim as complete until the handshake path and tests are traced end-to-end.
- OpenSky `app/main.js:3595-3619` creates frameless transparent windows with sandbox and context isolation, loads local HTML, and blocks popups/navigation. `app/preload.js:1-40` exposes an allowlisted bridge. This narrows renderer capabilities but does not alone prove every main-process handler is safe.
- **Disposition:** adapt typed message schemas and narrow IPC as patterns. Reuse a wire protocol only if separate brain/client processes are actually chosen. Otherwise avoid a WebSocket layer without need. Independently design/authenticate Godrick process ownership.

### Voice, STT, local inference, and wake phrase

- FreeFall Python audio capture uses optional audio dependencies and routes STT through `src/freefall/audio/stt.py`. Hosted transcription sends WAV to an OpenAI-compatible service (`:123-160`) or base64 WAV to Gemini (`:163-216`). Local Whisper validates loopback-only URLs and disables proxy/redirect behavior (`:223-254,261-306`). Local speech/model behavior is partly documented in root `README.md:405-416`; Windows client does not implement mic capture or wake phrase in its documented CLI (`clients/windows/README.md:7-10,70-74`).
- OpenSky renderer obtains mic media in `app/bar.js:367`; main routes audio around `app/main.js:2943-3054`. `app/speech.js:20-42,57-75,195-268` applies speech/noise gating. Packaged local Whisper lifecycle is in `app/whisper.js:26-50,59-90,113-153`; it binds loopback on a dynamically assigned port with a random request path, health-checks, and kills on close. Local service ports are declared in `app/local-services.js:4-13`.
- OpenSky's local vision model metadata/download is in `app/on-device.js:11-57`; it pins URL/revision/hash and invokes a local server. The Qwen model and license/redistribution rights require independent checking. No microphone or local model runtime was exercised.
- **Disposition:** rewrite GODRICK mic lifecycle, default-off behavior, wake phrase, and permission UX. Adapt local server lifecycle/integrity patterns only after the model license, binary provenance, and Windows runtime are verified. Do not claim FreeFall has a Windows wake phrase.

### Providers, routing, context, workflows, and safety policy

- FreeFall provider configuration/key aliases are in `src/freefall/config.py:27-59`; provider modules include OpenAI, Anthropic, Gemini, OpenRouter, DeepSeek, Vercel, OpenAI-compatible/local servers, and subscription/Live variants. Prompt/context construction is `src/freefall/brain/prompt.py:303-372`. Egress selection checks are in `src/freefall/safety/egress.py:1-21,49-78,80-120,133-155`; caller-chosen hosted specs must match user configuration, local status is determined from offline modes or loopback server addresses, and hosted STT is disabled when local-only mode is chosen unless explicitly named.
- FreeFall's safety gate applies hard deny and always-confirm checks, then a decider for some mutating actions (`src/freefall/safety/gate.py:1-51`). Its fast path is narrow (`:26-39`). Documentation says routine clicks/typing do not prompt (`:12-15`), so it does not satisfy a GODRICK policy that requires explicit approval for every real-money action without a separate Godrick rule.
- OpenSky provider keys/routing are in `app/providers.js:21-71,95-155`. It resolves many cloud routes; its documented payload destinations/data are in `SECURITY.md:26-45`. Workflow templates/validation are in `app/workflows.js:16-23,44-119`; replay and approval expectations are described in `SECURITY.md:86-90`.
- **Disposition:** adapt typed provider metadata, explicit destination disclosure, local/mock routing, and bounded workflow validation. Rewrite role policy, context isolation, fallback semantics, and approval policy for GODRICK. Provider docs do not establish no-cost use; OpenSky describes possible fractional charges for some key checks (`SECURITY.md:189`). No live provider calls or costs were incurred.

### Network, telemetry, credentials, updates, and privacy

- FreeFall's configured network defaults include OpenAI, Anthropic, Gemini, OpenRouter, DeepSeek, Vercel and local services (`src/freefall/config.py:47-59`). Additional provider endpoints include OpenAI Realtime, Gemini Live, Qwen Live, Typesafe, and Hugging Face model downloads. `src/freefall/safety/egress.py:49-78,80-120,142-155` constrains selected provider/decider specs; it is not a general network firewall. Selected hosted providers receive user-selected prompts/media by design.
- FreeFall `src/freefall/telemetry.py:1-5,22-43` says JSONL stays local but explicitly records typed text. Logs are owner-only by mode (`:29-36`), yet content remains sensitive. Do not describe this as content-free telemetry. Trace all call sites before reuse.
- FreeFall update code states the release feed uses GitHub, HTTPS-only host allowlisting, signed Ed25519 metadata, monotonic versions, streamed size caps, and SHA-256 validation (`src/freefall/update.py:1-22,43-57,83-113`). That code is not proof Windows update/install behavior works. Windows packaging docs say some native client and dependency binaries remain unsigned (`clients/windows/README.md:248-251`); inspect the full packaging path before any release claim.
- OpenSky provider endpoints include OpenAI, Google, DeepSeek, OpenRouter, Vercel AI Gateway, TrustedRouter, custom API gateways; source examples include `app/openai.js:80,107`, `app/deepseek.js:4`, `app/openrouter.js:6,24`, `app/vercel.js:7`, `app/trustedrouter.js:4`, and `app/connections.js:14-21,67`. Local services use `127.0.0.1` (`app/local-services.js:4-13`). Updates query `github.com` and `api.github.com` (`app/updates.js:4-7`); Codex download uses npm registry (`app/connector.js:144`); local Qwen model URL is Hugging Face (`app/on-device.js:11-28`). This is a searched host inventory, not a proven exhaustive runtime egress list.
- OpenSky gateway validation rejects URL credentials/query/fragment and limits cleartext HTTP to loopback/private destinations (`app/gateway-url.js:19-48`). `app/providers.js:58-71` copies known provider env settings and removes key variables from child environment. Security docs say saved keys use Electron `safeStorage`, while custom instructions/preferences remain plain text (`SECURITY.md:217-224`). Verify each path and platform backend before reuse.
- OpenSky updater checks release metadata and SHA-512 manifest content (`app/updates.js:18-20,73-87`); security docs describe Windows publisher checks and Linux release-account limits (`SECURITY.md:209-215`). No telemetry SDK was found in the first source search, but that is not proof of no telemetry across dependencies or all runtime paths.
- OpenSky security documentation explicitly discloses provider data transfers (`SECURITY.md:26-45`), provider/retention limitations, and that window-only mode is not OS isolation (`:114-116`). Documentation is evidence of intended policy, not a full source/runtime proof.
- **Disposition:** adapt egress inventories, loopback binding, bounded download verification, and key isolation patterns. Rewrite Godrick storage, logging, explicit consent, and update process. Reject broad claims such as "nothing leaves this computer" unless every path is proven.

### Windows packaging and third-party obligations

- FreeFall Windows packaging instructions are in `clients/windows/README.md:116-120`; tests/build commands are listed at `:88-111`. Python project/runtime constraints are in `pyproject.toml:5-12,19-28,77-96`. Hash pinning is not a complete dependency security review.
- OpenSky package metadata and scripts are in `package.json:1-26`; Windows ZIP/NSIS and extra Whisper/Llama resources begin at `:41-65,97-139,170-175`. Its security docs describe dependency checks and limits (`SECURITY.md:191-201`).
- OpenSky tests are under `test/`; `package.json:12,23,26` lists `node --test`, `check`, and `audit:deps`. FreeFall test/build targets include `make test-protocol`, `make test-windows`, `make check-windows`, and `make test-clients` (`protocol/README.md:25-34`; `clients/windows/README.md:88-111`). None ran here. Upstream test instructions are not authorization to run an unreviewed installer or external service.
- **Disposition:** adapt packaging verification concepts after supply-chain review. Do not copy release identities, signing settings, URLs, updater configuration, or bundled binaries. Check project MIT notices and all independent dependency, native binary, and model licenses first.

## Candidate matrix

| Capability | Candidate source | Disposition | Reason / gate |
| --- | --- | --- | --- |
| Windows overlay/window shell | OpenSky `app/main.js`, `app/preload.js`, UI windows | Adapt patterns; rewrite UI | Good Electron boundary candidate; Part 2 must select shell and review all IPC. Do not copy OpenSky branding/assets. |
| Windows capture | FreeFall WinRT capture or OpenSky Electron capture | Adapt one; reject duplicate backend | Need Windows target validation and a single Godrick-owned opt-in/stop/redaction pipeline. |
| OCR | OpenSky `label-worker.js` and tests | Adapt | Local OCR is useful; verify accuracy, mask/retention, model/data license, and that OCR never authorizes actions. |
| Input/UIA | OpenSky native/UIA or FreeFall Rust input/UIA | Adapt invariants; rewrite authority | Competing native stacks. FreeFall Windows Drive is currently refused; OpenSky has simulated tests, not race-free proof. Choose one after architecture/target tests. |
| Protocol | FreeFall JSON Schema/WebSocket | Adapt only if process split is chosen | Explicit schema and tests help; avoid needless IPC layer if one process suffices. Re-prove ownership. |
| Voice/wake phrase | OpenSky audio/Whisper; FreeFall audio/STT | Rewrite permission lifecycle; selectively adapt local service | Neither provides GODRICK's complete Windows wake behavior. Enforce silent/mic-off default first. |
| Routing and safety | FreeFall egress/gate; OpenSky providers/workflows | Adapt interfaces; rewrite policies | Different approval defaults and provider costs. Local/mock first; hard-block real-money actions without explicit operator approval. |
| Credentials/update/logs | Both sources' mechanisms | Adapt concepts; rewrite | Different platforms and policies. Typed text logs, cloud providers, plain-text preferences, and updater limits require a Godrick-specific threat model. |
| Bundled servers/models | Both repositories | Reject until audited | Independent license, hash, provenance, size, offline, and update obligations unresolved. |

## Open audit items before upstream reuse or Part 3

1. Trace complete call sites for capture and audio payloads from source to every provider; enumerate redirects, subprocess environment, browser/network paths, and local file writes.
2. Read all relevant tests and run safe, offline unit tests after reviewing test setup; do not run real desktop, provider, microphone, model download, packaging, or update tests without explicit consent and an isolated Windows runner.
3. Confirm the FreeFall Windows owner handshake code path and tests end-to-end; distinguish session token plumbing from proven peer authentication.
4. Inspect remaining FreeFall and OpenSky Windows packaging/update scripts and dependency/model license files, including bundled Tesseract/Whisper/Llama/Qwen components.
5. Compare audited findings against the latest Jarvis master spec. The current audit supports the user's Windows-first goals but does not select the shell or prove compatibility.
6. Review `docs/adr/0001-local-only-desktop-shell.md` as a provisional Part 2 decision. Keep source reuse blocked until unresolved audit items are closed.

## Audit conclusion

The references contain useful, independently testable patterns, but neither is a complete GODRICK foundation. OpenSky is the stronger Windows UI/capture/input candidate; FreeFall is the stronger source for typed cross-process protocol, Windows-native capture, and separate decider/egress concepts. That is a candidate ranking, not approval to copy code. The Part 2 Electron shell is provisional and contains no upstream code. Part 1 remains open until listed call paths, tests, and licenses are checked; no source code is approved for reuse yet.
