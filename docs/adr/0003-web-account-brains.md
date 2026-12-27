# ADR 0003: Web-Account Brains in Isolated Electron Sessions

- Status: accepted as a proposed mechanism; source, provider-terms, and Windows gates remain open
- Date: 2026-12-27
- Scope: ChatGPT, Claude, and Grok account adapters and fallback

## Context

The new plan selects the user's own ChatGPT, Claude, and Grok web accounts rather than API keys as the main brain pool. It explicitly acknowledges that this is DOM automation, not a supported API. DOM changes, rate limits, login walls, CAPTCHA, and provider terms can break or prohibit automation. No site code or verified terms have been reviewed yet.

## Decision

If provider terms permit the use, implement one site adapter per account under `godrick/brain/sites/`, with selectors held in one registry per site. Use Electron `BrowserWindow` instances backed by `session.fromPartition("persist:godrick-acct-<id>")`; do not add Playwright or a second Chromium runtime. At most one pool window may exist at a time. Close it at turn end and close all pool state at idle. Show it only for login, CAPTCHA, or an explicit manual-open action.

Send a prompt, observe completion by the site's stop control disappearing rather than a fixed sleep, extract the reply, and emit OpenAI-style deltas. Track healthy, cooling, capped, needs-login, and CAPTCHA states. Select least-recently-used healthy accounts, keep a thread sticky, and rotate only between turns, never mid-tool-call. CAPTCHA or login walls require user action; no stealth, residential proxy, or CAPTCHA bypass.

Free API keys may be used only for explicitly approved classification, compaction, and title work or emergency failover after their no-cost status is verified. Fail closed if a route could incur a charge. Do not put secrets in the renderer or logs.

## Network boundary

The ordinary renderer remains local-only. Pool windows get a separate, typed allowlist for `chatgpt.com`, `claude.ai`, `grok.com`, and the exact authentication/CDN hosts justified by source inspection. The current handoff does not name those hosts, so the allowlist remains disabled until the inventory is complete. Tests must reject an unlisted host and prove account partitions do not share cookies or storage.

## Honest caveats

This is browser DOM automation, not a supported provider API. Selectors can break; sites can rate-limit, change behavior, or disallow automation. Persistent partitions retain login state. If a provider's terms prohibit this use, disable that adapter; do not route around the restriction. These accounts may send user prompts to external providers, so every data path must be disclosed and approved before implementation.

## Alternatives

- Playwright with another browser: rejected; Electron already embeds Chromium and the plan forbids a second browser runtime.
- API-key-only brain pool: rejected as the primary brain path by the new owner-directed plan; retained only as the bounded, explicitly no-cost fallback described above.
- Silent retries, proxy rotation, or CAPTCHA bypass: rejected; require user-visible recovery and stop on provider controls.
