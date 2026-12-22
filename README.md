# GODRICK

GODRICK is a Windows-first personal AI operating system for Rugved. It will coordinate replaceable AI providers and controlled desktop capabilities while keeping screen, microphone, credentials, and user approval under explicit control.

## Project status

Part 2 has a minimal local-only Electron shell. It has no AI provider, screen capture, microphone, or desktop input. The root workspace still contains an Ideavo Next.js starter; it is not the selected desktop architecture. The shell decision is provisional while Part 1 audit items remain open.

## Start here

- Read [`AGENTS.md`](AGENTS.md) for project rules and the explicit implementation/verification constraints.
- Read [`docs/roadmap.md`](docs/roadmap.md) for the phased plan and acceptance gates.
- Read [`docs/source-provenance.md`](docs/source-provenance.md) before inspecting or reusing reference code.
- Read the latest GODRICK handoff in Jarvis MCP before each work session. Post a detailed handoff after every session.

## Current workspace checks

The root starter currently supports:

```sh
bun install --frozen-lockfile
bun run typecheck
```

These checks validate the existing starter only. They do not prove that the Windows desktop app builds or runs.

The desktop package has separate checks. Run them from `apps/desktop`:

```sh
bun install --frozen-lockfile
bun run check
```

`bun run start` launches Electron where a desktop display is available. The current sandbox has not verified a Windows launch.

## Safety and reuse

Do not modify the upstream FreeFall or OpenSky reference sources. Reuse only after documenting the exact source path, revision, license, dependency obligations, security implications, and tests. Never store tokens, credentials, model weights, or private user data in Git.
