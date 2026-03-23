# Typst Package Organization Analysis

This document analyzes the custom Typst packages linked via `typst-packages-share-local` and proposes improvements.

## Current state

```
~/.local/share/typst/packages/local/
├── ecsplico -> /mnt/vault-munin/workBench/typst/ecsplico         (symlink, git repo)
├── lukasstiftung -> /mnt/vault-munin/workBench/typst/lukasstiftung/ (symlink, git repo)
└── obsidian-render-example/
    └── 0.0.1/                                                     (installed copy)
```

### Package inventory

| Package | Version | Functions | Obsidian-compatible | Description |
|---------|---------|-----------|---------------------|-------------|
| **obsidian-render-example** | 0.0.1, 0.0.2 | `simple-report`, `gutachten` | Yes (both) | Starter templates bundled with plugin |
| **ecsplico** | 0.0.1 | `ecsplico-brief`, `ecsplico-concept`, `rechnung`, `rechnung-jveg` | Partial (2/4) | Business templates with ecsplico branding |
| **lukasstiftung** | 0.0.1 | `concept`, `einladung` | Yes (both) | Clinical/academic templates |

## Issues found

### 1. Duplicated gutachten template

`obsidian-render-example:0.0.2/gutachten.typ` is essentially the same template as `ecsplico:0.0.1/src/gutachten.typ`, with minor differences:

| Aspect | obsidian-render-example | ecsplico |
|--------|------------------------|----------|
| Function name | `gutachten(gericht, patient, ...)` | `conf(frontmatter: (...))` |
| Argument style | Flat named params + `..args` | Single `frontmatter` dict |
| wordometer | `0.1.4` | `0.1.2` |
| Hardcoded author | Yes (Matthias Bolz) | Yes (Matthias Bolz) |

**Recommendation:** Remove gutachten from `obsidian-render-example` and add it to `ecsplico` as a proper export. The `obsidian-render-example` package should remain a minimal starter template (`simple-report` only) for new users.

### 2. Duplicated fonts (Barlow + Source Sans Pro)

Both `ecsplico` and `lukasstiftung` bundle the full Barlow and Source Sans Pro font families (~2.5 MB each). This is ~5 MB of duplicated data.

**Recommendation:** Extract shared fonts into a separate `@local/shared-fonts:0.0.1` package, or rely on system-installed fonts with `--font-path` pointing to a shared location. The `justfile` in lukasstiftung already uses `--font-path ./fonts`.

### 3. Duplicated concept template logic

`ecsplico-concept` and `lukasstiftung/concept` share ~90% of their logic:
- Same color constants (color_yellow, color_red, color_green, color_blue, color_turquoise)
- Same fonts (Source Sans Pro body, Barlow titles)
- Same title page layout (decorative circles, logo, affiliations)
- Same heading/list styling
- Same TOC generation

Differences are only in defaults (logo, colors, affiliations).

**Recommendation:** Extract a shared `concept-base` function that both packages import, passing their branding via parameters. This eliminates code drift between the two copies.

### 4. ecsplico mixes unrelated concerns

The ecsplico package bundles four very different template types:

| Function | Type | Audience |
|----------|------|----------|
| `ecsplico-brief` | Business letter (DIN 5008) | Office/admin |
| `ecsplico-concept` | Concept document | Management/clinical |
| `rechnung` | Invoice | Accounting |
| `rechnung-jveg` | JVEG expert witness invoice | Forensic |

Plus two legacy files (`gutachten.typ`, `obsidian.typ`) that are not exported from `lib.typ` but still live in the package.

**Recommendation:** Split into focused packages:

```
@local/ecsplico-base:0.1.0       # letter-pro, utils, shared assets/fonts
@local/ecsplico-brief:0.1.0      # DIN 5008 business letter (imports base)
@local/ecsplico-concept:0.1.0    # Concept document (imports base)
@local/ecsplico-rechnung:0.1.0   # Invoice + JVEG invoice (imports base)
```

Or, if splitting feels like too much overhead, at least clean up the internal structure:

```
ecsplico/0.1.0/
├── typst.toml
├── lib.typ                # Exports: ecsplico-brief, ecsplico-concept, rechnung, rechnung-jveg
├── brief.typ
├── concept.typ
├── rechnung.typ
├── rechnung-jveg.typ
├── jveg.typ               # JVEG pricing/calculation
├── letter-pro.typ         # DIN 5008 base
├── utils.typ
├── assets/
│   ├── ecsplico-logo.png
│   └── unterschrift.jpg
└── fonts/                  # Or move to --font-path
```

### 5. Legacy `obsidian.typ` in ecsplico

`ecsplico/src/obsidian.typ` is a Pandoc-style template that predates the plugin. It uses `$template$` Pandoc variables and `json.decode()` — a completely different integration approach from the plugin's `sys.inputs`-based wrapper.

**Recommendation:** Remove or archive. The obsidian-typst-render plugin supersedes this approach entirely.

### 6. obsidian-render-example has too many versions

The repo ships three copies of this package:
- `typst-packages/local/obsidian-render-example/0.0.1/` (root)
- `typst-packages/local/obsidian-render-example/0.0.2/` (root, added recently)
- `examples/vault/typst-packages/local/obsidian-render-example/0.0.2/` (vault)
- `examples/vault/.obsidian/plugins/.../typst-packages/local/.../0.0.1/` (plugin-bundled)
- `examples/vault/.obsidian/plugins/.../typst-packages/local/.../0.0.2/` (plugin-bundled)

Five copies across two versions.

**Recommendation:** Keep only v0.0.2 in the root `typst-packages/`. The build script (`copy-to-vault`) handles distribution to the vault and plugin directories.

### 7. Incompatible templates not clearly documented

`rechnung` and `rechnung-jveg` don't accept a `body` parameter, making them incompatible with the plugin's `#show: doc => func(..typst-args, doc)` wrapper pattern. There's no error message — the compilation just fails with a cryptic Typst error about unexpected positional arguments.

**Recommendation:** Either:
- Add a `body` sink parameter to these functions: `rechnung(..., body) = { /* ignore body */ ... }`
- Or detect incompatible functions at the plugin level and show a helpful error

## Proposed package structure

```
~/.local/share/typst/packages/local/
├── ecsplico/
│   └── 0.1.0/
│       ├── typst.toml
│       ├── lib.typ          # flat exports, no src/ nesting
│       ├── brief.typ        # DIN 5008 letter
│       ├── concept.typ      # concept document
│       ├── rechnung.typ     # invoice (+ body sink for Obsidian compat)
│       ├── rechnung-jveg.typ
│       ├── jveg.typ
│       ├── letter-pro.typ
│       ├── utils.typ
│       └── assets/
├── lukasstiftung/
│   └── 0.1.0/
│       ├── typst.toml
│       ├── lib.typ          # exports: concept, einladung
│       ├── concept.typ      # inherits from shared concept base
│       ├── einladung.typ
│       └── assets/
└── obsidian-render-example/
    └── 0.1.0/
        ├── typst.toml
        ├── lib.typ          # exports: simple-report (only)
        └── simple-report.typ
```

Key changes:
- **Flatten** ecsplico's `src/` nesting
- **Remove** duplicated gutachten from obsidian-render-example
- **Remove** legacy `obsidian.typ`
- **Add body sinks** to invoice functions for Obsidian compatibility
- **Bump to 0.1.0** to signal the restructuring
- **Fonts** handled via `--font-path` or system installation, not bundled
