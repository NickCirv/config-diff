![Nicholas Ashkar — config-diff](assets/nicholas-ashkar/banner.png)

# config-diff

Compares flattened key/value data across environment and configuration files.




<a id="usage"></a>

<a id="compare-two-env-files"></a>

<a id="compare-json-configs-mask-secret-values-exit-1-if-any-diff"></a>

## What it does

- Environment, JSON, YAML, TOML and INI input.
- Ignored/equal keys.
- Masked values.
- Multiple output formats.


<a id="install"></a>

## Quickstart

Prerequisites: Node.js `>=20` and npm. The checkout below pins the source used for this documentation.

```sh
git clone https://github.com/NickCirv/config-diff.git
cd config-diff
git checkout ed9b5c022a0cdae4c230b2ca477478600c0ac198
node index.js package.json package.json --mask-values --exit-code
```

**Expected behavior (illustrative, not captured):** Compares the manifest with itself; expected difference count is zero.

Examples are source-inspected, **not runtime-tested**. See the research record for verification gaps.

## Boundaries and data

YAML, TOML and INI parsing is deliberately limited and may not preserve full-format semantics. --mask-values changes display, not the sensitivity of source files; JSON/patch outputs need review.

## Development

The manifest defines `npm test` as:

```sh
node --test
```

The captured suite is a smoke check, not end-to-end behavior coverage. Examples include “entry is valid JavaScript”. Tests were not run for this documentation revision.

See [implementation and command reference](docs/REFERENCE.md) for the package scripts and inspected interfaces, and [research record](docs/RESEARCH.md) for the pinned source, document decisions and unresolved checks.

## License and contact

See [LICENSE](LICENSE) for the original terms and attribution. Legal text is unchanged.

[Nicholas Ashkar](https://nicholashkar.com/) · [Discuss a project](https://nicholashkar.com/#oxblood-contact)
