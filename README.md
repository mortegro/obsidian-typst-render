# Obsidian Typst Render

An Obsidian plugin that renders markdown notes to PDF using a local [Typst](https://typst.app) installation and user-defined templates. It bridges Obsidian's YAML frontmatter and wiki-style image embeds with Typst's package/template system.

**Desktop only.** Requires a local `typst` CLI (v0.12+).

## How it works

```
Obsidian Note (.md)
  → Image resolution    — ![[wiki embeds]] and relative paths → vault-absolute paths
  → Frontmatter parsing — extract template package, function, and typst_arguments
  → Wrapper generation  — emit Typst code that imports the template and renders via cmarker
  → Compilation         — typst compile with --root, --input, --package-path
  → Open PDF
```

When you run the **Render to PDF** command, the plugin:

1. Reads the active markdown file
2. Resolves all image references (Obsidian wiki embeds and relative paths) to vault-absolute paths
3. Extracts the `typst_arguments` namespace from YAML frontmatter
4. Generates a Typst wrapper that imports your chosen template, spreads the arguments, and renders the markdown body through [cmarker](https://typst.app/universe/package/cmarker/)
5. Shells out to `typst compile` and opens the resulting PDF

## Installation

1. Install [Typst](https://github.com/typst/typst) and ensure `typst` is on your PATH
2. Copy `main.js` and `manifest.json` into your vault at `.obsidian/plugins/obsidian-typst-render/`
3. Optionally copy `typst-packages/` into the same directory (provides the bundled example template)
4. Enable the plugin in Obsidian Settings → Community Plugins

## Configuration

Open Settings → Typst Render to configure:

| Setting | Default | Description |
|---------|---------|-------------|
| **Typst Executable Path** | `typst` | Path to the `typst` binary |
| **Default Package** | `@local/obsidian-render-example:0.0.2` | Typst package used when frontmatter doesn't specify one |
| **Default Function** | `simple-report` | Template function used when frontmatter doesn't specify one |
| **Extra Package Paths** | _(empty)_ | Additional package directories (`:` separated on Linux/macOS, `;` on Windows) |

## Frontmatter conventions

Control rendering through YAML frontmatter in your notes:

```yaml
---
typst-template: "@local/obsidian-render-example:0.0.2"
typst-function: "simple-report"
typst_arguments:
  title: "My Document"
  author: "Jane Doe"
  date: "2026-03-23"
tags:
  - notes
---

# Document content here...
```

### Keys

| Key | Required | Description |
|-----|----------|-------------|
| `typst-template` | No | Typst package specifier (`@namespace/name:version`). Falls back to plugin default. |
| `typst-function` | No | Template function name. Falls back to plugin default. |
| `typst_arguments` | No | Nested object of arguments passed to the template function via `..spread`. |

- `typst-package` is accepted as a deprecated alias for `typst-template`
- `typst-template` takes priority when both are present
- All other frontmatter keys (tags, aliases, etc.) are **not** passed to the Typst template — only `typst_arguments` is forwarded

### Why `typst_arguments`?

Obsidian notes typically contain metadata keys like `tags`, `aliases`, `cssclasses` that are meaningless to Typst templates. Spreading the entire frontmatter into a template function would cause unknown-argument errors. The dedicated `typst_arguments` namespace isolates template parameters from Obsidian metadata, making the plugin compatible with any standard Typst package.

## Package path resolution

Typst's `--package-path` CLI flag accepts only a single directory. When multiple package sources are configured, the plugin **merges** them into a temporary staging directory so all packages are visible to the compiler.

Priority (highest to lowest):

1. **Extra Package Paths** — user-configured additional roots (from settings)
2. **`vault/typst-packages/`** — vault-local, user-authored packages
3. **`plugin/typst-packages/`** — plugin-bundled fallback packages

When packages with the same name exist in multiple sources, the higher-priority source wins.

## Image resolution

The plugin resolves four image source patterns before compilation:

| Pattern | Example | Resolution |
|---------|---------|------------|
| Wiki embed | `![[photo.jpg]]` | `![photo.jpg](/Assets/photo.jpg)` |
| Wiki embed + alt | `![[photo.jpg\|My Photo]]` | `![My Photo](/Assets/photo.jpg)` |
| Standard markdown | `![alt](photo.jpg)` | `![alt](/Assets/photo.jpg)` |
| Relative path | `![alt](subdir/photo.jpg)` | Resolved by basename lookup |

- Lookup is **case-insensitive** by basename
- Already-absolute paths (`/...`) and URLs (`http://...`) are left unchanged
- If two files share the same basename, the first one (alphabetically by vault path) wins
- Image resolution only processes the markdown body — YAML frontmatter is preserved verbatim

## Example vault

The `examples/vault/` directory contains a ready-to-use Obsidian vault with example notes and a v0.0.2 template package. See [`examples/vault/README.md`](examples/vault/README.md) for setup instructions.

## Development

```bash
# Install dependencies
npm install

# Dev build (watches for changes, copies to example vault)
npm run dev

# Production build
npm run build

# Run tests
npm test

# Test coverage
npm run coverage
```

### Installing local Typst packages system-wide

```bash
./install-local-packages.sh
```

This copies `typst-packages/local/*` to the system-dependent Typst package directory.

## Architecture

```
main.ts                      Plugin entry: registers command, loads settings, resolves plugin dir
src/
  settings.ts                Settings interface, defaults, and settings tab UI
  frontmatter.ts             YAML frontmatter parsing — extracts template/function/arguments
  template.ts                Generates the Typst wrapper code (imports, #show rule, cmarker)
  image-resolver.ts          Resolves wiki embeds and relative image paths to vault-absolute
  compiler.ts                Creates temp .typ wrapper, shells out to typst compile, cleans up
  package-path.ts            Merges multiple package directories into a single --package-path
  commands/
    render-pdf.ts            Orchestrates the full render pipeline
```

## Limitations

- **Desktop only** — requires filesystem access and a local `typst` binary
- **Basename-only image resolution** — files with duplicate basenames in different directories resolve to the alphabetically-first path; there's no way to disambiguate beyond using vault-absolute paths
- **Single cmarker version** — the cmarker package version is compiled into the wrapper (currently v0.1.8)
- **JSON type limitations** — `typst_arguments` values pass through YAML/JSON, which only supports strings, numbers, booleans, arrays, and objects. Typst-specific types like ratios (`60%`), lengths (`2cm`), or `image()` calls cannot be expressed in frontmatter. Templates that need full Obsidian compatibility should either use JSON-safe types for their parameters or parse string values internally (e.g. `int(alpha-str.trim("%")) * 1%`)

## License

MIT
