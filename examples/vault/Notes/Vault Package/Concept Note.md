---
typst-template: "@local/obsidian-render-example:0.0.2"
typst-function: simple-report
tags:
  - concept
  - research
  - example
status: in-progress
typst_arguments:
  title: "Concept: Markdown to PDF via Typst"
  subtitle: "Architecture & Design Decisions"
  author: "Research Team"
  date: "2026-02-23"
  abstract: >
    An exploration of the design decisions behind the obsidian-typst-render plugin.
    Why was the typst_arguments approach chosen, and what alternatives were considered?
---

# Problem Statement

When a user writes a note in Obsidian, the YAML frontmatter serves *two masters*:

1. **Obsidian** — for `tags`, `aliases`, `cssclasses`, Dataview fields, etc.
2. **Typst** — named arguments for the template function (e.g. `title`, `author`).

The challenge is cleanly separating these two concerns.

## Approaches Considered

### ❌ Approach A: Unpack all keys

```yaml
---
tags: [obsidian]
title: "My Doc"
---
```

```typst
// Breaks immediately if tags is not in the function signature
#show: doc => my-template(..frontmatter, doc)
// error: unexpected argument: tags
```

**Verdict:** Fails as soon as any non-Typst key appears in frontmatter.

### ❌ Approach B: Pass as single dict

```typst
#show: doc => my-template(frontmatter: frontmatter, doc)
// error: unexpected argument: frontmatter
```

**Verdict:** Only works for custom templates explicitly written for this plugin.

### ✅ Approach C: Dedicated `typst_arguments` namespace

```yaml
tags: [obsidian]           # ignored by Typst ✓
typst_arguments:
  title: "My Doc"          # forwarded ✓
```

```typst
#let args = frontmatter.typst_arguments
#show: doc => my-template(..args, doc)
```

**Verdict:** Works with any Typst Universe package. No template modifications required.

# Implementation

The plugin reads `typst_arguments` in `parseFrontmatter()` and exposes it as
a typed `typstArguments: Record<string, unknown>` in the return value, separate
from the raw `frontmatter` dict. The generated Typst wrapper always uses:

```typst
#let typst-args = if "typst_arguments" in frontmatter {
  frontmatter.typst_arguments
} else { (:) }

#show: doc => my-func(..typst-args, doc)
```

The empty-dict fallback `(:)` means templates with all-default parameters still
work even when the user omits `typst_arguments` entirely.

# Conclusion

The namespace approach is the only solution that:

- Works with **standard Typst Universe packages** (no sink arguments needed)
- Safely **ignores** arbitrary Obsidian/Dataview metadata
- Requires **no user configuration** beyond writing proper frontmatter
