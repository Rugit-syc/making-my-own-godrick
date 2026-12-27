# OpenJarvis and OpenUltron Source Audit

## Status and evidence

**Blocked: no pinned OpenJarvis or OpenUltron source is present in this checkout.** Jarvis entry #59 claims both projects are Apache-2.0, but it gives no repository URL, tag, or commit. That claim is not verified from source. No OpenJarvis/OpenUltron code has been copied or run.

The entries below are an audit register, not a completed source audit. `Unknown` means no source evidence is available. The default action is reject until the exact tagged source is available and that row is filled. FreeFall and OpenSky are separate immutable references; their evidence does not transfer to these projects.

| Component | Source path | License | Transitive dependencies | Native APIs | Processes / ports opened | Telemetry | RAM class | Proposed action | Why |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Supervisor surface | OpenUltron URL/tag and entrypoint not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Target is one Python sidecar on `127.0.0.1`; verify actual listeners and child processes | Unknown | Unmeasured; project target is under 40 MB idle for the whole product | Reject pending source audit | No executable or lifecycle evidence |
| Tool registry | OpenJarvis URL/tag and registry path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown | Unknown | Unmeasured | Reject pending source audit | Tool authority and dispatch effects are unknown |
| Memory backend | OpenJarvis URL/tag and backend paths not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; inspect file access, sockets, and subprocesses | Unknown | Unmeasured; inspect retained data and idle cost | Reject pending source audit | Persistence, encryption, retention, and teardown are unknown |
| Skills | OpenJarvis URL/tag and skill loader paths not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; inspect whether skills can launch processes or access network/files | Unknown | Unmeasured | Reject pending source audit | Skill execution authority is unknown |
| Wake word | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; verify microphone, model, and helper-process lifecycle | Unknown | Unmeasured; must be zero while disabled | Reject pending source audit | Mic-off default and teardown are unverified |
| STT | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; identify local/cloud endpoints and child processes | Unknown | Unmeasured; unload behavior is unverified | Reject pending source audit | Voice data destination, model, and idle footprint are unknown |
| TTS | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; identify audio devices and helper processes | Unknown | Unmeasured | Reject pending source audit | Audio-device permissions and teardown are unknown |
| Pilot | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; inspect UIA, screen, keyboard, mouse, and child-process access | Unknown | Unmeasured | Reject pending source audit | No desktop action is approved until each boundary and stop path is tested |
| Android app | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; inspect services, permissions, and network endpoints | Unknown | Unmeasured on target phone | Reject pending source audit | APK provenance, signing, permissions, and update path are unknown |
| Tailscale pairing | OpenUltron source path not supplied | Apache-2.0 claimed by #59; unverified | Unknown | Unknown | Unknown; pairing target is not documented in source; sidecar target remains loopback-only | Unknown | Unmeasured | Reject pending source audit | Device-token storage, revocation, relay, and exposure are unknown |

## License and notice obligations

The handoff claims OpenJarvis and OpenUltron are Apache-2.0. Before any source use, verify the exact pinned revisions contain the expected `LICENSE` and `NOTICE`, preserve required notices, inspect third-party notices, and record the pinned commit and archive SHA-256 if an archive is used. Do not treat the license of either project as covering its transitive dependencies, models, binaries, or Android artifacts.

## Required install-time disablement

| Feature | Required state | Evidence status |
| --- | --- | --- |
| Telemetry / analytics / crash reporting | Disabled; no unreviewed outbound reporting | Unknown until source and runtime configuration are inspected |
| Auto-update | Disabled; updates are pinned and explicitly reviewed | Unknown until source and packaging configuration are inspected |
| Ollama / local model startup | No local model in the flow; Ollama may remain installed but stopped | Unknown until startup paths and defaults are inspected |
| OmniRoute | Not installed or started; native Godrick routing owns the pool | Unknown until sidecar dependencies and startup configuration are inspected |

## Electron pool boundary

The new plan selects Electron `BrowserWindow` sessions via `session.fromPartition("persist:godrick-acct-<id>")`, not Playwright or a second Chromium process. This is a design decision, not a verified isolation claim. The renderer remains local-only. Pool windows must use one typed host allowlist, reject every unlisted host, and prove per-account isolation and teardown in tests. The exact authentication and CDN hostnames are not supplied, so the allowlist cannot be completed or enabled yet.

The sidecar target is `127.0.0.1` only. The phone/Tailscale route must not weaken that boundary; a specific relay design and tests are still required before the phone phase. Do not use residential proxies, stealth modes, or CAPTCHA bypass. If a provider disallows account automation, disable that site and use an approved route instead.

## Gate

No upstream source is copied, installed, or started until the exact tagged revisions are available and every required row has source-backed dependency, API, process/port, telemetry, and resource findings with a justified adopt/adapt/reject decision. The actual Lenovo Windows laptop is required to measure the 40 MB idle target and validate tray, wake, restart, and teardown behavior.
