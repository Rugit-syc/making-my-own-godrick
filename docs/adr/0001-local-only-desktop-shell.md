# ADR 0001: Local-Only Windows Desktop Shell

- Status: accepted for the initial Part 2 shell only; engine and browser-network decisions are superseded by ADR 0002 and ADR 0003, and capture scope is amended by ADR 0004
- Date: 2026-12-22
- Scope: desktop shell and trust boundary; not capture, input, voice, AI routing, updater, or packaging

This record preserves the initial shell decision and evidence. It does not override the later session decisions, which remain gated on source audit and Windows validation.

## Context

GODRICK must not incur provider, gateway, speech, or model-hosting charges. Copying provider client code does not remove provider billing: cost begins when a paid remote service receives a request. The initial shell must therefore contain no provider routes, API-key settings, remote fallback, or model calls.

The workspace already uses Bun. OpenSky demonstrates a Windows Electron shell, but Part 1 audit and license/runtime checks remain open. Part 2 may build an independent shell without copying upstream code. The current Next.js starter remains untouched.

## Decision

Use a separate Electron desktop package under `apps/desktop`, pinned to Electron `45.7.0`, for the first Windows shell. This is a narrow, provisional choice based on the Windows desktop requirements and available source evidence. It does not approve reuse of OpenSky code or settle the long-term architecture if Windows validation fails.

The shell loads only local renderer files. It denies renderer network requests, blocks navigation and new windows, denies permission requests, and exposes one read-only status IPC method. It has no AI provider, API key, cloud speech, screen capture, microphone, or desktop-input implementation.

## Zero-charge policy

- Do not bypass provider billing, exploit service loopholes, or disguise paid usage.
- Keep cloud/provider integrations absent from the initial runtime.
- Use only local inference or explicitly no-cost services after separate approval and verification. Local inference remains the default; no remote fallback is allowed.
- Block external renderer network requests and test rejection. A later local service may use loopback only after a narrowly scoped exception, explicit tests, and documentation.
- Never add API-key fields, cloud SDKs, telemetry, update checks, or remote catalogs without a new ADR, egress tests, and explicit no-cost evidence.
- Software cannot guarantee zero future charges after new network code is added. Every future egress path must fail closed unless reviewed and tested. Hardware, electricity, storage, and ordinary development downloads are outside provider billing.

## Alternatives

- Reuse OpenSky whole application: rejected. It brings cloud provider routes, broad UI/workflow scope, branding, and unresolved dependency/license/runtime obligations.
- Reuse FreeFall whole application: rejected. The Windows client is headless and currently refuses Drive without consent UI; it does not deliver the Windows overlay or wake phrase.
- Next.js as the desktop shell: rejected for this slice. It is a web starter and does not supply the required native desktop boundary.
- Tauri or Rust-only shell: deferred. Reconsider if Electron fails Windows testing or has unacceptable size/security tradeoffs.

## Consequences and limits

- The first window is a local-only status shell, not a working assistant. Screen, microphone, input, and model services arrive only in later parts.
- Renderer network requests are blocked in this shell. Main-process code could still add network access later; code review and tests must keep that boundary closed.
- The current sandbox is Linux. This slice cannot prove Windows launch, permissions, DPI behavior, signing, or input/capture behavior.
- Electron, its dependencies, and all future local model assets need independent license and supply-chain review. Electron's free distribution does not make provider calls free.
