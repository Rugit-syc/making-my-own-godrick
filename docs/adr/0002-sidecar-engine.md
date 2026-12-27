# ADR 0002: OpenUltron Sidecar, Not Fork-and-Replace

- Status: accepted as the target architecture; implementation blocked on the source audit and Phase 1 Windows gate
- Date: 2026-12-27
- Scope: engine process boundary and ownership

## Context

The current Electron application owns the GODRICK identity, renderer boundary, tray/lifecycle owner, settings, and orchestration. The new owner-authorized plan says to run OpenUltron as a replaceable engine sidecar and use OpenJarvis components for agents, tools, memory, skills, connectors, and evaluations. The handoff claims both sources are Apache-2.0, but no URL, tag, commit, or source tree is available yet; see `docs/source-audit-openultron.md`.

## Decision

Keep the existing Electron application as the trusted shell and supervisor. Do not replace it with a forked OpenUltron UI. The Python sidecar is a child process bound only to `127.0.0.1`, started on demand by the supervisor, never auto-started, and stopped on idle or quit. Godrick remains the lifecycle owner and may replace the engine without replacing its trust boundary.

## Alternatives

- Fork-and-replace the current application: rejected. It would discard the existing Electron boundary and transfer lifecycle/security ownership upstream.
- Embed the engine inside the Electron process: rejected. It couples the shell to the engine runtime and removes the explicit process boundary.
- Build engine, tools, memory, and skills from scratch: rejected. It duplicates capabilities the new plan assigns to OpenJarvis/OpenUltron.

## Consequences and gates

- Verify the exact OpenUltron/OpenJarvis tags, Apache notices, dependency licenses, startup behavior, listeners, telemetry, and resource use before vendoring or running either source.
- Add both sources as immutable pinned gitlinks only after their URLs and SHAs are confirmed; preserve `LICENSE` and `NOTICE` obligations.
- Prove child-process teardown, loopback-only traffic, no sidecar at idle, and the whole-product under-40-MB idle target on the Lenovo Windows laptop. Linux tests are not that proof.
- Tailscale phone traffic must use a separately reviewed relay to the loopback service; do not bind the sidecar to a wider interface to make pairing work.
