<div align="center">

# config-diff

**Spot every key change between config files — .env, JSON, YAML, TOML, INI.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue?labelColor=0B0A09)](LICENSE)
![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?labelColor=0B0A09)
![Node >=18](https://img.shields.io/badge/node-%3E%3D18-informational?labelColor=0B0A09)

</div>

## Install
```bash
npx github:NickCirv/config-diff <file1> <file2>
```

## Usage
```bash
# Compare two .env files
npx github:NickCirv/config-diff .env.development .env.production

# Compare JSON configs, mask secret values, exit 1 if any diff
npx github:NickCirv/config-diff config-v1.json config-v2.json --mask-values --exit-code
```

| Flag | Description |
|------|-------------|
| `--show-equal` | Also show keys that are identical |
| `--mask-values` | Show `***` instead of actual values |
| `--ignore <key>` | Ignore a key (repeat for multiple) |
| `--format <fmt>` | Output format: `default` \| `json` \| `table` \| `patch` |
| `--exit-code` | Exit with code 1 if any differences found |

## What it does
Parses two config files — auto-detecting format from extension or content — then produces a coloured diff of added, removed, and changed keys. Nested JSON/YAML objects are flattened to dot-notation keys before comparison, so every leaf value is compared directly. Output can be coloured terminal text, JSON, table, or unified-patch format.

---
<sub>Zero dependencies · Node >=18 · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
