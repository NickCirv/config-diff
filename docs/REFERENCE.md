# config-diff — implementation reference

Source revision: `ed9b5c022a0cdae4c230b2ca477478600c0ac198`. This reference records source declarations; it is not a transcript of a successful run.

## Entrypoint and runtime

[package.json](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/package.json) declares `index.js`. Node.js `>=20` and npm.

Executable mapping: `config-diff` → `./index.js`, `cdiff` → `./index.js`.

## Supported workflow

Environment, JSON, YAML, TOML and INI input; ignored/equal keys; masked values; multiple output formats.

YAML, TOML and INI parsing is deliberately limited and may not preserve full-format semantics. --mask-values changes display, not the sensitivity of source files; JSON/patch outputs need review.

## Command reference

The commands below use the installed executable name. From the pinned checkout, replace it with the `node` entrypoint shown above. Options and command branches were cross-checked against captured source; examples are not execution transcripts.

| Flag | Description |
|------|-------------|
| `--show-equal` | Also show keys that are identical |
| `--mask-values` | Show `***` instead of actual values |
| `--ignore <key>` | Ignore a key (repeat for multiple) |
| `--format <fmt>` | Output format: `default` \| `json` \| `table` \| `patch` |
| `--exit-code` | Exit with code 1 if any differences found |

## Package scripts

| Script | Exact command |
| --- | --- |
| `test` | `node --test` |

## Implementation sources

[index.js](https://github.com/NickCirv/config-diff/blob/ed9b5c022a0cdae4c230b2ca477478600c0ac198/index.js).

## Verification boundary

No repository code, tests, network operation, hook installer or migration was executed for this review. Source inspection supports the documented interface; runtime correctness and external-service compatibility remain unverified.
