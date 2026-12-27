# ADR 0004: Keep Single-Frame Capture; Defer Continuous Screen

- Status: accepted for the current vertical slice
- Date: 2026-12-27
- Scope: screen capture and future WebRTC streaming

## Context

The current GODRICK capture contract is one consent-gated local frame with explicit Stop, crop, and manual opaque masks. The new plan keeps screen capture single-frame and defers WebRTC/live video until Part 4b, after the vertical slice. It does not approve continuous capture now.

## Decision

Keep the existing single-frame contract and teardown behavior unchanged in this session. The future screen interface may be stubbed, but no WebRTC transport, frame loop, or continuous capture is added before Part 4b. Do not stream screen data to a brain during this slice.

## Consequences and gates

- Preserve visible consent, one-frame-per-approval, manual review, Stop invalidation, and local-only handling in the current path.
- Part 4b must define explicit user-visible state, destination disclosure, frame-rate policy, lifecycle teardown, and Windows tests before any continuous path is implemented.
- A Linux smoke test proves mocked/local behavior only. Do not claim Windows capture support until Rugved runs the checklist on the laptop.
