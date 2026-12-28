# Third-Party Inventory

This is a provenance inventory, not reuse approval, a security certification, or a complete transitive-license review. No listed upstream code is distributed in the GODRICK runtime.

| Reference | Repository / supplied source | Pin | Root license | NOTICE | Nested conflict | Signature status | Distribution state |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OpenUltron | `https://github.com/codeWithNitish01/OpenUltron.git` | `ultron-v1.1.0`, `8ee93c965993322ed755903ffefd3825f989a131` | Apache-2.0 | Present; credits OpenJarvis and Nitish (`.ideavo/vendor/openultron/NOTICE:1-18`) | `frontend/src-tauri/Cargo.toml:1-6` declares MIT; no nested MIT license file found | Tag is lightweight/unsigned; commit signature cannot be verified because public key is unavailable | audit-only, read-only, not distributed |
| OpenJarvis | `https://github.com/open-jarvis/OpenJarvis.git` | `desktop-v1.0.5`, `bb5bd1aaea8c7d962c3d65f4816cfb7022cc4836` | Apache-2.0 | No root or nested NOTICE in tracked tree | No nested conflict identified in the recorded audit | Annotated tag is unsigned; commit signature cannot be verified because public key is unavailable | audit-only, read-only, not distributed |
| OpenSky | `https://github.com/saadkamal/opensky.git` | `5c2ade734129fccf3c625f95fe31f2262b5455cc` | MIT per `docs/source-provenance.md:14-20` | Not rechecked; submodule deliberately uninitialized | Not rechecked | UNVERIFIED; source/tag not examined in this session | audit-only, read-only, not distributed; outside P1c scope |
| FreeFall archive reference | `walidboulanouar/freefall`, identified by supplied archive README | Archive SHA-256 `ca488b2ea20a59b98bfa967640b71a05be62c1db9664fefc1bfb7f037b93cbf0`; no verified upstream commit | MIT per `docs/source-provenance.md:5-12` | No separate NOTICE status established; retain copyright and permission notice | Not rechecked in this session | No verified Git commit/signature | archive-reference only, read-only, not distributed |

The parent repository records OpenJarvis and OpenUltron as immutable gitlinks. OpenSky is an uninitialized gitlink. FreeFall is a plain tracked tree extracted from the supplied archive, not a gitlink. No entry in this table grants permission to copy or distribute code. OpenJarvis NOTICE and OpenUltron nested Tauri license remain the two reuse decisions.
