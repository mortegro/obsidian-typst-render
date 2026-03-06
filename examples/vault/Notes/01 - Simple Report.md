---
typst-template: "@local/obsidian-render-example:0.0.1"
typst-function: simple-report
tags:
  - example
  - typst
aliases:
  - Simple Report
typst_arguments:
  title: "Getting Started with Typst Render"
  subtitle: "A minimal example note"
  author: "Your Name"
  date: "2026-02-23"
  abstract: >
    This note demonstrates how the obsidian-typst-render plugin passes
    only the typst_arguments to the template function, keeping all other
    Obsidian frontmatter keys (tags, aliases, etc.) safely isolated.
---

# Introduction

This is the simplest possible example. Open this note in Obsidian and run
**Typst Render → Render to PDF** to generate a PDF.

Notice the frontmatter above:

- `tags` and `aliases` are standard Obsidian keys — they do **not** reach Typst.
- Only the contents of `typst_arguments` are forwarded to `simple-report(...)`.

## How it works

The plugin generates a temporary Typst wrapper like this:

```typst
#import "@local/obsidian-render-example:0.0.1": simple-report

#let frontmatter = json.decode(sys.inputs.frontmatter)
#let typst-args = if "typst_arguments" in frontmatter {
  frontmatter.typst_arguments
} else { (:) }

#show: doc => simple-report(..typst-args, doc)
```

Only `title`, `subtitle`, `author`, `date`, and `abstract` are unpacked — exactly what the function expects.

## Markdown support

The renderer converts your markdown body via the `cmarker` package, so standard formatting works:

- **Bold**, *italic*, `inline code`
- [Hyperlinks](https://typst.app)
- Block quotes and fenced code blocks

> This is a block quote rendered as Typst content.

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"

print(greet("Typst"))
```
