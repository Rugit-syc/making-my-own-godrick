# P1d-b Install-Time Assertion Register

These rows define a future configuration contract. They do not describe active runtime behavior. Each test reads JSON from `GODRICK_P1D_B_CONFIG` only when that file and `GODRICK_SIDECAR_BINARY` both exist. Tests never execute the binary. Absent sidecar/config causes a skip; execution is deferred to P2b.

| ID | Configuration assertion | Test | Status / unblock |
| --- | --- | --- | --- |
| P1DB-01 | `telemetry.enabled=false`; `traces.enabled=false` | `telemetry and traces are disabled` | DEFERRED — run against installed P2b configuration. |
| P1DB-02 | `updates.auto_update=false`; release tag `ultron-v1.1.0`, SHA `8ee93c965993322ed755903ffefd3825f989a131` | `updates are off and release pin is fixed` | DEFERRED — run against installed P2b configuration and preserve exact pin. |
| P1DB-03 | Ollama registered, not running; `omniroute.local_fallback=""` | `Ollama is registered but stopped and fallback is empty` | DEFERRED — run against installed P2b configuration; empty string only. |
| P1DB-04 | Native router selected; OmniRoute disabled | `native router is selected and OmniRoute is absent` | IMPLEMENTED in P7 — native ordered router added in `apps/desktop/providers/`; exact commit SHA is recorded in the P7 Jarvis checkpoint and will be copied here in P8 because a commit cannot contain its own SHA. |
| P1DB-05 | CLI PyPI polling disabled; no root PyPI publish workflow | `PyPI polling and publish workflow are absent` | DEFERRED — run against installed P2b configuration and confirm workflow inventory. |
| P1DB-06 | Eight agents total, six gated, only `orchestrator` and `native_openhands` enabled | `only orchestrator and native_openhands are enabled` | DEFERRED — run against installed P2b configuration. |
| P1DB-07 | Local vision disabled/out of route | `local vision is out of path` | DEFERRED — run against installed P2b configuration. |
| P1DB-08 | STT model `base.en`, cloud preferred online, unload after 90 seconds | `STT uses base.en, cloud online, and unloads after 90 seconds` | DEFERRED — run against installed P2b configuration; separately verify approved cloud terms/cost before enablement. |
| P1DB-09 | Vite runtime disabled; static frontend prebuilt | `Vite is absent at runtime and static assets are prebuilt` | DEFERRED — run against installed P2b configuration and runtime process list. |
| P1DB-10 | Android Gemma disabled; brain source `linked_pc`; API-key fallback enabled | `Android Gemma is off with linked-PC brain and key fallback` | DEFERRED — run against installed P2b configuration and authorized fallback policy. |

Configuration JSON keys above are the test interface for P2b. No runtime configuration or provider adapter was added in P1d-b.
