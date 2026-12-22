# Source Provenance and Reuse Rules

This document records supplied upstream references. It does not approve reuse or certify security. Do not edit files inside `.ideavo/vendor/`.

## FreeFall

- Supplied archive: `.ideavo-attachments/freefall-main_1_.zip`.
- SHA-256: `ca488b2ea20a59b98bfa967640b71a05be62c1db9664fefc1bfb7f037b93cbf0`.
- Upstream identified by its README: `walidboulanouar/freefall`; version `0.3.0`.
- Extracted reference: `.ideavo/vendor/freefall`.
- The archive contains no verified Git commit. Project `LICENSE` declares MIT; retain its copyright and permission notice in copies or substantial portions.
- The parent Git index already tracks 770 files under this reference tree. Do not remove or rewrite them as part of unrelated work. Any future change needs explicit provenance and user intent.

## OpenSky

- Upstream: `https://github.com/saadkamal/opensky`.
- Recorded revision: `5c2ade734129fccf3c625f95fe31f2262b5455cc`.
- Reference path: `.ideavo/vendor/opensky`.
- Project `LICENSE` declares MIT, copyright 2026 Saad Kamal and Opensky contributors. Retain its notice for copied substantial portions.
- The parent Git index records this path as a gitlink at the recorded revision. `.gitmodules` maps it to the upstream URL so another clone can initialize the reference.

## Reuse checklist

Before copying any component into Godrick:

1. Record exact upstream repository, revision/archive hash, source paths, and modifications.
2. Check project and file-level license notices plus transitive dependency, binary, and model licenses.
3. Trace the complete data and control flow for screens, microphone, credentials, network, updates, and actions.
4. Read relevant tests and run suitable tests. Record what was not tested.
5. Document the threat boundary and limits. Do not claim safety from source review alone.
6. Add required notices and a source-audit entry before integrating code.

The supplied reference applications have different architectures. Do not copy either repository wholesale into the runtime or assume its security controls satisfy GODRICK requirements.
