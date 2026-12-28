# OpenUltron Nested Tauri License Memo

## Evidence

- Pinned repository: `https://github.com/codeWithNitish01/OpenUltron.git`, tag `ultron-v1.1.0`, commit `8ee93c965993322ed755903ffefd3825f989a131`.
- Root `LICENSE` is Apache-2.0 (`.ideavo/vendor/openultron/LICENSE:1-2`). Root `NOTICE` is present (`.ideavo/vendor/openultron/NOTICE:1-18`).
- Nested package declares `license = "MIT"` at `.ideavo/vendor/openultron/frontend/src-tauri/Cargo.toml:6`.
- No nested MIT license file was found in the tracked Tauri package. The project root Apache-2.0 license does not resolve the nested MIT declaration by itself.
- Tag is lightweight/unsigned. Its commit matches the supplied SHA, but the commit signature cannot be verified because the signer public key is unavailable. Unsigned status is an audit-only risk, not approval to copy.

## Exact affected path list

All tracked paths under `frontend/src-tauri/` in the pinned OpenUltron tree:

```text
frontend/src-tauri/Cargo.lock
frontend/src-tauri/Cargo.toml
frontend/src-tauri/Entitlements.plist
frontend/src-tauri/Info.plist
frontend/src-tauri/binaries/.gitignore
frontend/src-tauri/build.rs
frontend/src-tauri/capabilities/default.json
frontend/src-tauri/icons/128x128.png
frontend/src-tauri/icons/128x128@2x.png
frontend/src-tauri/icons/256x256.png
frontend/src-tauri/icons/32x32.png
frontend/src-tauri/icons/icon.icns
frontend/src-tauri/icons/icon.ico
frontend/src-tauri/icons/icon.png
frontend/src-tauri/scripts/download-ollama.sh
frontend/src-tauri/scripts/verify-arm64-pe.mjs
frontend/src-tauri/src/lib.rs
frontend/src-tauri/src/main.rs
frontend/src-tauri/src/overlay.html
frontend/src-tauri/tauri.conf.json
```

## Two paths out

1. Resolve the MIT-versus-Apache-2.0 scope with upstream and obtain the required nested license/NOTICE files before copying any affected path.
2. Exclude the entire `frontend/src-tauri/` package from any copy.

Current decision: OPEN. No Tauri path has been copied, built, installed, or executed. The nested package must remain excluded until Rugved records a resolution.
