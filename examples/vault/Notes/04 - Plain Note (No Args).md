---
typst-template: "@local/obsidian-render-example:0.0.2"
typst-function: simple-report
tags:
  - draft
  - no-args-example
---

# Plain Note — Using Template Defaults

This note has **no `typst_arguments` key** at all.

The plugin handles this gracefully: when `typst_arguments` is absent, the generated
Typst wrapper passes an empty dict `(:)` to the template function:

```typst
#let typst-args = if "typst_arguments" in frontmatter {
  frontmatter.typst_arguments
} else { (:) }   // ← empty dict, function uses its default values

#show: doc => simple-report(..typst-args, doc)
```

Since `simple-report` defines sensible defaults for all named parameters:

```typst
#let simple-report(
  title: "Untitled Report",
  subtitle: none,
  author: none,
  date: none,
  abstract: none,
  doc,
) = { ... }
```

…the render succeeds without errors — you just get a generic title page.

## When to use this pattern

- Quick draft notes you want to render without filling in all metadata
- Testing that your template has good defaults
- Notes where the rendered content matters more than the title page
