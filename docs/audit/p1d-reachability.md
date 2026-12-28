# P1d Reachability Report

Initial analysis was report-only. Resolver uses Node built-ins and static regular expressions for require/import/import(), preload, file URLs, path.join(__dirname, ...), workflow paths, package entry points/scripts, test entries, and required named seeds.

Baseline: 66e9c352ab46906eda14715ac355cc794d1c60a8; baseline test count/typecheck are recorded by the operator before this scan.
Baseline tests: 24.
Baseline typecheck: pass.
Seeds: .github/workflows/quality.yml, apps/desktop/src/capture-coordinator.cjs, apps/desktop/src/main.cjs, apps/desktop/src/preload.cjs, apps/desktop/test/action-contract.test.cjs, apps/desktop/test/bridge.test.cjs, apps/desktop/test/capture-contract.test.cjs, apps/desktop/test/capture-coordinator.test.cjs, apps/desktop/test/capture-transform.test.cjs, apps/desktop/test/electron-smoke.cjs, apps/desktop/test/network-policy.test.cjs, apps/desktop/test/security-boundary.test.cjs, apps/desktop/test/status.test.cjs, scripts/reachability.mjs.
Unresolved package/workflow seeds: none.
Unresolved dynamic loaders or path joins: none.
Counts: 63 KEEP, 66 DELETE candidates, 129 files scanned.

## P1d-a execution record

- Deleted only the 66 paths marked DELETE above. `next-env.d.ts` was an ignored, untracked generated file; the other 65 candidates were tracked.
- Antigravity search found no non-vendor references; no replacement was needed.
- Typecheck passed after root manifest and tsconfig pruning. Desktop suite passed all 24 baseline tests.
- Launch state: USER-PENDING. First `bun run smoke` could not find Electron. Installed only the existing locked desktop dependencies with `bun install --frozen-lockfile` (Electron 45.7.0). The retry reached the binary but the sandbox lacks `libatk-bridge-2.0.so.0`, so no app round-trip completed.

Startup log:

```text
$ electron test/electron-smoke.cjs
Downloading Electron binary...
/home/user/project/apps/desktop/node_modules/electron/dist/electron: error while loading shared libraries: libatk-bridge-2.0.so.0: cannot open shared object file: No such file or directory
error: script "smoke" exited with code 127
```

| Path | Inbound refs | Hop count from nearest seed | Decision / reason |
| --- | --- | ---: | --- |
| `.github/workflows/quality.yml` | none | 0 | KEEP — reachable from seed: workflow file |
| `.gitignore` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.gitmodules` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo` | not traversed by design | n/a | KEEP — .ideavo is protected by phase rules and excluded from scanning |
| `.ideavo-attachments/andrej-karpathy-skills-main.zip` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/Caveman-v1.zip` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/planner-skill.zip` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/Screenshot_2026-12-27_212414.png` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/Screenshot_2026-12-27_212449.png` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/Screenshot_2026-12-27_212506.png` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/Screenshot_2026-12-27_212519.png` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo-attachments/universal-deep-research-v1-updated.zip` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `.ideavo/vendor/freefall` | not traversed by design | n/a | KEEP — vendor source is immutable and excluded from reachability scan |
| `.ideavo/vendor/openjarvis` | not traversed by design | n/a | KEEP — vendor source is immutable and excluded from reachability scan |
| `.ideavo/vendor/opensky` | not traversed by design | n/a | KEEP — vendor source is immutable and excluded from reachability scan |
| `.ideavo/vendor/openultron` | not traversed by design | n/a | KEEP — vendor source is immutable and excluded from reachability scan |
| `AGENTS.md` | none | n/a | KEEP — project or tool configuration is retained |
| `apps/desktop/bun.lock` | none | n/a | KEEP — project or tool configuration is retained |
| `apps/desktop/package.json` | none | n/a | KEEP — project or tool configuration is retained |
| `apps/desktop/src/action-contract.cjs` | apps/desktop/package.json:1 (package script check: ./src/action-contract.cjs); apps/desktop/test/action-contract.test.cjs:3 (require/import(): ../src/action-contract.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/capture-contract.cjs` | apps/desktop/package.json:1 (package script check: ./src/capture-contract.cjs); apps/desktop/src/main.cjs:3 (require/import(): ./capture-contract.cjs); apps/desktop/test/capture-contract.test.cjs:3 (require/import(): ../src/capture-contract.cjs); apps/desktop/test/capture-coordinator.test.cjs:4 (require/import(): ../src/capture-contract.cjs); apps/desktop/test/electron-smoke.cjs:6 (require/import(): ../src/capture-contract.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/capture-coordinator.cjs` | apps/desktop/package.json:1 (package script check: ./src/capture-coordinator.cjs); apps/desktop/src/main.cjs:4 (require/import(): ./capture-coordinator.cjs); apps/desktop/test/capture-coordinator.test.cjs:3 (require/import(): ../src/capture-coordinator.cjs); apps/desktop/test/electron-smoke.cjs:5 (require/import(): ../src/capture-coordinator.cjs) | 0 | KEEP — reachable from seed: required named seed |
| `apps/desktop/src/capture-transform.cjs` | apps/desktop/package.json:1 (package script check: ./src/capture-transform.cjs); apps/desktop/src/capture-coordinator.cjs:3 (require/import(): ./capture-transform.cjs); apps/desktop/test/capture-transform.test.cjs:3 (require/import(): ../src/capture-transform.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/main.cjs` | apps/desktop/package.json:1 (package script check: ./src/main.cjs) | 0 | KEEP — reachable from seed: apps/desktop/package.json main |
| `apps/desktop/src/network-policy.cjs` | apps/desktop/package.json:1 (package script check: ./src/network-policy.cjs); apps/desktop/src/main.cjs:6 (require/import(): ./network-policy.cjs); apps/desktop/src/security-boundary.cjs:1 (require/import(): ./network-policy.cjs); apps/desktop/test/network-policy.test.cjs:7 (require/import(): ../src/network-policy.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/preload.cjs` | apps/desktop/package.json:1 (package script check: ./src/preload.cjs); apps/desktop/src/main.cjs:32 (path.join(__dirname): ./preload.cjs); apps/desktop/test/bridge.test.cjs:22 (path.join(__dirname): ./../src/preload.cjs); apps/desktop/test/electron-smoke.cjs:40 (path.join(__dirname): ./../src/preload.cjs) | 0 | KEEP — reachable from seed: apps/desktop/src/main.cjs preload |
| `apps/desktop/src/renderer/app.js` | apps/desktop/package.json:1 (package script check: ./src/renderer/app.js); apps/desktop/src/renderer/index.html:12 (HTML src/href: ./app.js) | 2 | KEEP — reachable from seed |
| `apps/desktop/src/renderer/index.html` | apps/desktop/src/main.cjs:9 (path.join(__dirname): ./renderer) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/renderer/style.css` | apps/desktop/src/renderer/index.html:11 (HTML src/href: ./style.css) | 2 | KEEP — reachable from seed |
| `apps/desktop/src/security-boundary.cjs` | apps/desktop/package.json:1 (package script check: ./src/security-boundary.cjs); apps/desktop/src/main.cjs:5 (require/import(): ./security-boundary.cjs); apps/desktop/test/electron-smoke.cjs:7 (require/import(): ../src/security-boundary.cjs); apps/desktop/test/security-boundary.test.cjs:9 (require/import(): ../src/security-boundary.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/src/status.cjs` | apps/desktop/package.json:1 (package script check: ./src/status.cjs); apps/desktop/src/main.cjs:7 (require/import(): ./status.cjs); apps/desktop/test/electron-smoke.cjs:8 (require/import(): ../src/status.cjs); apps/desktop/test/status.test.cjs:3 (require/import(): ../src/status.cjs) | 1 | KEEP — reachable from seed |
| `apps/desktop/test/action-contract.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/bridge.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/capture-contract.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/capture-coordinator.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/capture-transform.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/electron-smoke.cjs` | apps/desktop/package.json:1 (package script check: ./test/electron-smoke.cjs); apps/desktop/package.json:1 (package script smoke: ./test/electron-smoke.cjs) | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/network-policy.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/security-boundary.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `apps/desktop/test/status.test.cjs` | none | 0 | KEEP — reachable from seed: test entry point |
| `bun.lock` | none | n/a | KEEP — project or tool configuration is retained |
| `components.json` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `docs/adr/0001-local-only-desktop-shell.md` | none | n/a | KEEP — project documentation is retained |
| `docs/adr/0002-sidecar-engine.md` | none | n/a | KEEP — project documentation is retained |
| `docs/adr/0003-web-account-brains.md` | none | n/a | KEEP — project documentation is retained |
| `docs/adr/0004-screen-deferred.md` | none | n/a | KEEP — project documentation is retained |
| `docs/audit/p1d-reachability.md` | none | n/a | KEEP — docs/audit is protected by phase rules |
| `docs/audit/session-baseline.md` | none | n/a | KEEP — docs/audit is protected by phase rules |
| `docs/roadmap.md` | none | n/a | KEEP — project documentation is retained |
| `docs/source-audit-openultron.md` | none | n/a | KEEP — project documentation is retained |
| `docs/source-audit.md` | none | n/a | KEEP — project documentation is retained |
| `docs/source-provenance.md` | none | n/a | KEEP — project documentation is retained |
| `eslint.config.mjs` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `next-env.d.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `next.config.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `package.json` | none | n/a | KEEP — project or tool configuration is retained |
| `postcss.config.mjs` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `proxy.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `public/file.svg` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `public/globe.svg` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `public/next.svg` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `public/vercel.svg` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `public/window.svg` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `README.md` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `scripts/reachability.mjs` | none | 0 | KEEP — reachable from seed: reachability report generator |
| `src/app/favicon.ico` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
| `src/app/globals.css` | src/app/layout.tsx:4 (import: ./globals.css) | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/app/layout.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/app/page.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/accordion.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/alert-dialog.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/alert.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/aspect-ratio.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/avatar.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/badge.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/breadcrumb.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/button-group.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/button.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/calendar.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/card.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/carousel.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/chart.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/checkbox.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/collapsible.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/command.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/context-menu.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/dialog.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/drawer.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/dropdown-menu.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/empty.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/field.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/form.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/hover-card.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/input-group.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/input-otp.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/input.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/item.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/kbd.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/label.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/menubar.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/message-scroller.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/navigation-menu.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/pagination.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/popover.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/progress.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/questionnaire.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/radio-group.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/resizable.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/scroll-area.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/select.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/separator.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/sheet.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/sidebar.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/skeleton.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/slider.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/sonner.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/spinner.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/switch.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/table.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/tabs.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/textarea.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/toggle-group.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/toggle.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/components/ui/tooltip.tsx` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/hooks/use-mobile.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `src/lib/utils.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `tailwind.config.ts` | none | n/a | DELETE — no static inbound path from explicit seeds; report-only candidate |
| `tsconfig.json` | none | n/a | KEEP — project or tool configuration is retained |
| `tsconfig.tsbuildinfo` | none | n/a | KEEP — non-code asset or metadata; not a deletion candidate from this regex scan |
