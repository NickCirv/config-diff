# config-diff — documentation research

Reviewed 21 September 2026. Public GitHub source only.

## Revision and scope

- Commit: [`ed9b5c022a0cdae4c230b2ca477478600c0ac198`](https://github.com/NickCirv/config-diff/commit/ed9b5c022a0cdae4c230b2ca477478600c0ac198).
- Tree: `9929c92a7cd9e189d52d499c30dd6ea99f86ab45`; truncated: `false`.
- Capture: 6 of 6 eligible text files; all eligible text files.
- Method: package and entrypoint inspection, implementation-interface review, targeted behavior/limitation inspection, and test-source review. This is not an exhaustive correctness or security audit.
- Commands run against repository code: **none**. External services, deployment and npm publication were not verified.

## Claim and evidence map

| Documentation claim | Pinned evidence | Assessment |
| --- | --- | --- |
| Runtime, executable and development commands | [package.json](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/package.json) | Source declaration inspected; runtime unverified |
| Compares flattened key/value data across environment and configuration files. | [index.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/index.js) | Implementation interfaces inspected; behavior not executed |
| Environment, JSON, YAML, TOML and INI input; ignored/equal keys; masked values; multiple output formats. | [index.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/index.js) | Source-backed scope, not a test result |
| YAML, TOML and INI parsing is deliberately limited and may not preserve full-format semantics. --mask-values changes display, not the sensitivity of source files; JSON/patch outputs need review. | [index.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/index.js) | Material limits documented; service compatibility remains open |
| Existing checks | [test/smoke.test.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/test/smoke.test.js) | Test source read; no passing-run claim |

## Documentation inventory and disposition

| Existing document | Decision |
| --- | --- |
| [README.md](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/README.md) | Rewritten with source-specific purpose, direct checkout setup, limitations and verification status. Old section fragments retained where practical. |

Added `docs/REFERENCE.md` for the observed implementation and command surface, and this research record. Protected license and attribution files remain in their original locations without edits. No source or product UI was changed.

## Quality dimensions

| Dimension | Status | Evidence / next step |
| --- | --- | --- |
| Pinned provenance | Verified | Captured commit, tree and per-file hashes recorded below |
| Interface documentation | Partially verified | Source inspection only; run clean-checkout quickstart |
| Runtime behavior | Unverified | No repository execution in this review |
| Test results | Unverified | Existing tests were not run |
| Deployment / package availability | Unverified | No remote publish or live-service check |
| Visual / link checks | Unverified | Portfolio renderer and independent QA are separate from this authoring step |

## Unresolved issues

YAML, TOML and INI parsing is deliberately limited and may not preserve full-format semantics. --mask-values changes display, not the sensitivity of source files; JSON/patch outputs need review.

## Captured source inventory

This lists captured provenance, not a claim that every line received a full audit. Binary/generated/excluded files are outside the eligible text capture.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| [LICENSE](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/LICENSE) | `68729cab364d82364078b08d8580ccfa51dc69c81a7d64e8d8d47a1da6c9349d` | 1072 |
| [README.md](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/README.md) | `51f83f923b8acb24cade8b0db9b24d49f09c834eabbab6e8b0be8060b96373b0` | 1571 |
| [package.json](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/package.json) | `aca05084c7ebec0cf7487725dc98df1c90f071cbb42c3ab93d78f619de0fa2f4` | 584 |
| [.github/workflows/ci.yml](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/.github/workflows/ci.yml) | `e818f4e6bd805f798665dbbf04964d02f12fc59dd7f18903ad63d26d374ae3f0` | 380 |
| [index.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/index.js) | `cf2c7f8e37f5710a45b66c308ef9d0326d6bdeb69f4be0e4a8830bdbcf21881c` | 13808 |
| [test/smoke.test.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/test/smoke.test.js) | `31178f9e769b3cc662acbdb5a9984a51a26132adb2f1a6ecf1b6d94cc9470c1f` | 338 |
