# Example Obsidian Vault -- `obsidian-typst-render`

This is an example Obsidian vault demonstrating the **`obsidian-typst-render`** plugin with multiple Typst template packages.

## Setup

1. Open this folder as an Obsidian vault.
2. Enable the **Typst Render** community plugin (install from `obsidian-typst-render` in the community list, or copy `main.js` + `manifest.json` into `.obsidian/plugins/obsidian-typst-render/`).
3. In plugin settings, make sure:
   - **Typst Executable Path** points to your `typst` binary (default: `typst`)
   - **Default Package**: `@local/obsidian-render-example:0.0.2`
   - **Default Function**: `simple-report`

### Package resolution

All packages are available via `vault/typst-packages/local/`:

```
vault/typst-packages/local/
├── obsidian-render-example/0.0.2/    ← copied (bundled with plugin)
├── ecsplico -> .../typst/ecsplico    ← symlink to workBench
└── lukasstiftung -> .../typst/lukasstiftung  ← symlink to workBench
```

No `extraPackagePaths` setting needed. If the symlinks break on a different machine, either recreate them or set **Extra Package Paths** to `~/.local/share/typst/packages`.

## Vault layout

```
Notes/
├── Plain/
│   └── Plain Note (No Args).md          ← no typst_arguments, uses plugin defaults
│
├── Vault Package/                        ← @local/obsidian-render-example:0.0.2
│   ├── Simple Report.md                  ← simple-report with title/author/date
│   ├── Concept Note.md                   ← design rationale documentation
│   └── Forensic Report (gutachten).md    ← gutachten template
│
├── Ecsplico/                             ← @local/ecsplico:0.0.1
│   ├── Brief (DIN 5008).md              ← DIN 5008 business letter
│   ├── Concept.md                        ← branded concept document
│   ├── Gutachten.md                      ← forensic psychiatric report
│   ├── Stellungnahme.md                  ← expert statement (Epikrise style)
│   └── Rechnung.md                       ← invoice with line items
│
└── Lukasstiftung/                        ← @local/lukasstiftung:0.0.1
    ├── Concept.md                        ← clinical/academic concept
    └── Einladung (growing roots).md      ← event invitation (A5)
```

## Available templates

### `@local/obsidian-render-example:0.0.2` (bundled)

| Function | Description |
|----------|-------------|
| `simple-report` | Minimal report with centered title page |
| `gutachten` | Forensic psychiatric expert report |

### `@local/ecsplico:0.0.1`

| Function | Description |
|----------|-------------|
| `ecsplico-brief` | DIN 5008 business letter with ecsplico branding |
| `ecsplico-concept` | Concept document with title page and TOC |
| `ecsplico-gutachten` | Forensic report (flat params, optional bibliography) |
| `ecsplico-stellungnahme` | Expert statement / Epikrise (letter format) |
| `rechnung` | Invoice with line items and tax calculation |
| `rechnung-jveg` | JVEG expert witness invoice (§§ 5--12 JVEG) |

### `@local/lukasstiftung:0.0.1`

| Function | Description |
|----------|-------------|
| `concept` | Clinical/academic concept with green branding |
| `einladung` | Event invitation (A5 growing-roots format) |

## Frontmatter conventions

| Key | Purpose |
|---|---|
| `typst-template` | Package specifier, e.g. `@local/ecsplico:0.0.1` |
| `typst-function` | Function to call, e.g. `ecsplico-gutachten` |
| `typst_arguments` | **All** arguments passed to that function (nested dict) |

Any other frontmatter keys (`tags`, `aliases`, Dataview fields...) are **safely ignored** by the Typst renderer.

### Type limitations

`typst_arguments` values pass through YAML -> JSON -> Typst. Only JSON-safe types work: strings, numbers, booleans, arrays, and objects. Typst-native types like ratios (`60%`), lengths (`2cm`), or `image()` calls cannot be expressed in frontmatter -- use template defaults for those.

## Rendering a note

Open any `.md` file, then run the command:
**Typst Render -> Render to PDF**
