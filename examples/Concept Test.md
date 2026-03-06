---
typst-template: "@local/concept:0.0.1"
typst-function: concept
typst_arguments:
  title: "My Concept"
  subtitle: "A Typst Render Plugin Example"
  author: "Test User"
  date: "2024-05-20"
---

# Introduction

This is a test document to verify the `obsidian-typst-render` plugin with the `concept` package.

## Features

- Uses `typst_arguments` to pass metadata cleanly to the template function.
- Renders using the local concept package.
- Supports standard markdown formatting.
- Compatible with any standard Typst Universe package — no sink arguments needed.

1. Ordered List item 1
2. Ordered list item 2

- Unordered list item
- Another item

> Blockquote example.

```python
def hello():
    print("Hello World")
```
