# P2b Readiness Checklist

Status: preparation only. This checklist does not install, build, execute, or copy upstream code. P2b remains blocked until the evidence below is attached and the two provenance decisions are closed.

## Laptop and workspace evidence

| Check | Required evidence | Result / evidence slot |
| --- | --- | --- |
| Accepted baseline | Current `HEAD` descends from the accepted SHA in `docs/audit/session-baseline.md` | SHA: ____________________; ancestry command/result: ____________________ |
| Submodule state | Paste complete `git submodule status`; OpenJarvis and OpenUltron must remain at their accepted pins with clean worktrees | Output: ____________________ |
| OpenSky decision | Decide whether OpenSky remains out of scope and uninitialized or receives a separately authorized audit | Rugved decision/date: ____________________; no initialization until authorized |
| Quality workflow | GitHub Actions Quality run for commit `6d2bdc1` | Run URL: ____________________ |
| Windows CI | `windows-desktop` job conclusion for the same run | Conclusion: ____________________; log/evidence: ____________________ |
| Target laptop | Record Windows version/build, device, and test date | Details: ____________________ |
| Desktop smoke | Run the existing Electron smoke round-trip on target laptop; retain complete startup log and exit status | Command: ____________________; exit: ______; log: ____________________ |
| Idle/resource target | Measure idle memory using recorded method; do not infer the 40 MB target from source | Method: ____________________; measurement: ____________________ |
| Safety baseline | Confirm capture, microphone, and desktop input remain off until explicit user approval | Test/evidence: ____________________ |

Do not mark Windows or launch verified from source inspection or a Linux test. The sandbox smoke attempt is user-pending because `libatk-bridge-2.0.so.0` is unavailable there.

## Provenance gate — two open decisions

| Decision | Evidence | Rugved decision / owner | Gate condition |
| --- | --- | --- | --- |
| OpenJarvis NOTICE | Pinned OpenJarvis tree has no root or nested `NOTICE`; root license is Apache-2.0 | Decision: ____________________; date: __________ | Reconstruct and verify required notices, or exclude OpenJarvis code. No copying/distribution until resolved. |
| OpenUltron nested Tauri license | Root license is Apache-2.0; `frontend/src-tauri/Cargo.toml:1-6` declares MIT; no nested MIT license file was found | Decision: ____________________; date: __________ | Resolve the dual-license and required license files/notices, or exclude the nested Tauri package. No copying/distribution until resolved. |

Unsigned/unverified tag signatures remain a recorded risk, not a blocker for audit-only read-only pins. Signed replacement pins or published signer keys are the documented condition to remove that risk. They do not close either license/NOTICE decision.

## Readiness decision

- [ ] Evidence slots are complete and linked.
- [ ] Both provenance decisions are recorded and the license/NOTICE gate is resolved before any upstream code reuse.
- [ ] OpenSky scope is explicit; no unapproved submodule action occurred.
- [ ] No upstream source was copied, modified, installed, built, or executed as part of this checklist.
- [ ] Rugved authorizes the next phase explicitly.

Decision owner: Rugved. Date: __________. Notes: ____________________
