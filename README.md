# GODRICK

GODRICK is a Windows-first personal AI operating system for Rugved. It will coordinate replaceable AI providers and controlled desktop capabilities while keeping screen, microphone, credentials, and user approval under explicit control.

## Project status

Part 0, repository foundation, is in progress. No Godrick runtime code exists yet. The current workspace still contains an Ideavo Next.js starter; it is not the selected desktop architecture. Architecture selection follows the source audit.

## Start here

- Read [`AGENTS.md`](AGENTS.md) for project rules and the explicit implementation/verification constraints.
- Read [`docs/roadmap.md`](docs/roadmap.md) for the phased plan and acceptance gates.
- Read [`docs/source-provenance.md`](docs/source-provenance.md) before inspecting or reusing reference code.
- Read the latest GODRICK handoff in Jarvis MCP before each work session. Post a detailed handoff after every session.

## Current workspace checks

The starter workspace currently supports:

```sh
bun install --frozen-lockfile
bun run typecheck
```

These checks validate the existing starter only. They do not prove that a Windows desktop app builds or runs.

## Safety and reuse

Do not modify the upstream FreeFall or OpenSky reference sources. Reuse only after documenting the exact source path, revision, license, dependency obligations, security implications, and tests. Never store tokens, credentials, model weights, or private user data in Git.
