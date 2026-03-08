# Example Obsidian Vault — `obsidian-typst-render`

This is an example Obsidian vault demonstrating the **`obsidian-typst-render`** plugin.

## Setup

1. Open this folder as an Obsidian vault.
2. Enable the **Typst Render** community plugin (install from `obsidian-typst-render` in the community list, or copy `main.js` + `manifest.json` into `.obsidian/plugins/obsidian-typst-render/`).
3. In plugin settings, make sure:
   - **Typst Executable Path** points to your `typst` binary (default: `typst`)
   - **Default Package**: `@local/obsidian-render-example:0.0.2`
   - **Default Function**: `simple-report`

## Vault layout

```
vault/
├── Notes/
│   ├── 01 - Simple Report.md       ← minimal example with typst_arguments
│   ├── 02 - Concept Note.md        ← concept package with rich metadata
│   ├── 03 - Forensic Report.md     ← full gutachten demo
│   └── 04 - Plain Note.md          ← no typst_arguments (function defaults)
├── typst-packages/                 ← local Typst packages for this vault
│   └── obsidian-render-example/0.0.2/
└── .obsidian/                      ← Obsidian config
```

## Frontmatter conventions

| Key | Purpose |
|---|---|
| `typst-template` | Package specifier, e.g. `@local/obsidian-render-example:0.0.2` |
| `typst-function` | Function to call, e.g. `simple-report` |
| `typst_arguments` | **All** arguments passed to that function (nested dict) |

Any other frontmatter keys (`tags`, `aliases`, Dataview fields…) are **safely ignored** by the Typst renderer.

## Rendering a note

Open any `.md` file below, then run the command:
**Typst Render → Render to PDF**
