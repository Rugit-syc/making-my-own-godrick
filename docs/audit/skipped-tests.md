# P1d-b Skipped Tests

All ten tests are in `apps/desktop/test/p1d-b-install.test.cjs`. Each activates only when both `GODRICK_P1D_B_CONFIG` and `GODRICK_SIDECAR_BINARY` point to existing regular files. The tests read the JSON config and never execute the binary. Current P2b sidecar/config is absent, so these tests skip. The provider adapter now exists at `apps/desktop/src/provider-adapter.cjs`; adapter absence is no longer a skip condition.

| Test name | Activation condition at P2b |
| --- | --- |
| `P1d-b: telemetry and traces are disabled` | Both env paths exist; config has telemetry and traces fields. |
| `P1d-b: updates are off and release pin is fixed` | Both env paths exist; config exposes auto-update state and pinned release tag/SHA. |
| `P1d-b: Ollama is registered but stopped and fallback is empty` | Both env paths exist; config exposes Ollama registration/running state and empty OmniRoute fallback. |
| `P1d-b: native router is selected and OmniRoute is absent` | Both env paths exist; `apps/desktop/src/provider-adapter.cjs` exists; config selects native router and disables OmniRoute. |
| `P1d-b: PyPI polling and publish workflow are absent` | Both env paths exist; config disables CLI polling and root workflow inventory contains no PyPI/publish workflow. |
| `P1d-b: only orchestrator and native_openhands are enabled` | Both env paths exist; config reports eight agents, six gated, and only the two named agents enabled. |
| `P1d-b: local vision is out of path` | Both env paths exist; config marks local vision disabled. |
| `P1d-b: STT uses base.en, cloud online, and unloads after 90 seconds` | Both env paths exist; config reports model, online preference, and unload interval. |
| `P1d-b: Vite is absent at runtime and static assets are prebuilt` | Both env paths exist; config reports Vite disabled and static assets prebuilt. |
| `P1d-b: Android Gemma is off with linked-PC brain and key fallback` | Both env paths exist; config reports Android Gemma disabled, linked-PC brain, and API-key fallback. |

Current latest local runner result after P7: 40 total, 30 pass, 10 skip, 0 fail. Five new provider-router tests and the stub-provider test pass; the ten above remain the only P1d-b skips.
