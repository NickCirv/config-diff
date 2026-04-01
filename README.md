![Banner](banner.svg)

# config-diff
> Intelligently diff config files. .env, JSON, YAML, TOML, INI — all supported.

```bash
npx config-diff .env.development .env.production
npx config-diff config-v1.json config-v2.json
```

```
config-diff · .env.dev vs .env.prod
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+ REDIS_URL         (new in production)
~ NODE_ENV          "development" → "production"
~ LOG_LEVEL         "debug" → "error"
- DEBUG_MODE        (only in development)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1 added · 1 removed · 2 changed
```

## Commands
| Command | Description |
|---------|-------------|
| `config-diff <f1> <f2>` | Diff two config files |
| `--mask-values` | Show *** instead of values |
| `--ignore <key>` | Ignore a key |
| `--format json\|patch\|table` | Output format |
| `--exit-code` | Exit 1 on any diff |

## Install
```bash
npx config-diff
npm install -g config-diff
```

---
**Zero dependencies** · **Node 18+** · Made by [NickCirv](https://github.com/NickCirv) · MIT
