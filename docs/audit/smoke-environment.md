# Electron Smoke Environment

Recorded: 2026-12-28 UTC. Purpose: make the sandbox smoke failure and laptop-parity evidence reproducible.

| Fact | Observed value |
| --- | --- |
| Distribution | Debian GNU/Linux 12 (bookworm), x86_64 |
| glibc | 2.36 (`Debian GLIBC 2.36-9+deb12u14`) |
| Effective UID / root | UID 1001; not root |
| Non-interactive sudo | `sudo -n true` exit 0; process UID is still non-root |
| Cached Electron binary | Present at `apps/desktop/node_modules/electron/dist/electron` |
| Smoke command | `bun run smoke` from `apps/desktop` |
| Missing symbol error | `/home/user/project/apps/desktop/node_modules/electron/dist/electron: error while loading shared libraries: libatk-bridge-2.0.so.0: cannot open shared object file: No such file or directory` |

The sandbox policy forbids `apt-get`, despite non-interactive sudo being available. Debian Bookworm runtime packages were fetched from `deb.debian.org` and extracted locally; no system packages were installed. Local library path: `.local/electron-libs/usr/lib/x86_64-linux-gnu`. Smoke environment must prepend that path to `LD_LIBRARY_PATH` and `.local/electron-libs/usr/bin` to `PATH`. Electron and Xvfb `ldd` resolve all shared libraries with this path. Local `xvfb-run -a /usr/bin/true` passed. `.local/` is ignored by `.gitignore`.

Two Electron app startup attempts through the new smoke runner failed with the same display error. No process-stays-up, window, or provider-render assertion passed. Exact repeated log excerpt:

```text
[PID] ERROR:ui/ozone/platform/x11/ozone_platform_x11.cc:257] Missing X server or $DISPLAY
[PID] ERROR:ui/aura/env.cc:253] The platform failed to initialize. Exiting.
```

Per the two-startup-failure fallback, the new smoke runner was withdrawn; the stub provider and ignored local libraries remain. `apps/desktop/package.json` retains its prior smoke command. This is not Windows or target-laptop smoke evidence.
