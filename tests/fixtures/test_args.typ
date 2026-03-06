// ============================================================
// test_args.typ — Demonstrates the robust typst_arguments approach
// used by the obsidian-typst-render plugin.
// ============================================================

// Minimal template that matches a typical Typst Universe package signature.
// Note: NO sink argument (..args). This is intentional — standard packages
// don't have one, and that's exactly why we can't blindly unpack the whole
// Obsidian frontmatter.
#let my-template(title: none, author: none, doc) = [
  *Title:* #title \
  *Author:* #author
  #doc
]

// Simulated raw Obsidian frontmatter dict (as the plugin would decode it from JSON).
// It contains Obsidian-specific keys (tags) alongside user data — a realistic scenario.
#let raw-frontmatter = (
  "typst-template": "@local/concept:0.0.1",
  "typst-function": "my-template",
  "tags": ("obsidian", "notes"), // Obsidian key — MUST NOT reach the template
  "aliases": (), // Another Obsidian key
  "some-dataview-field": "WIP", // Arbitrary Dataview metadata — MUST NOT reach template
  "typst_arguments": (
    // The dedicated namespace for template arguments
    "title": "My Document",
    "author": "Matthias",
  ),
)

// ─── Approach 1a: Unpack entire frontmatter (BROKEN — do not use) ───────────
// #show: doc => my-template(..raw-frontmatter, doc)
// → ERROR: unexpected argument: typst-template, tags, aliases, some-dataview-field …
// This will always break when the user has ANY non-Typst frontmatter key.

// ─── Approach 1b: Pass frontmatter as a single dict (BROKEN — do not use) ───
// #show: doc => my-template(frontmatter: raw-frontmatter, doc)
// → ERROR: unexpected argument: frontmatter
// Standard packages don't accept a generic "frontmatter" named param.

// ─── Approach 2: Unpack only typst_arguments (CORRECT — what the plugin does) ─
// The plugin generates exactly this pattern in the wrapper .typ file.
#let typst-args = if "typst_arguments" in raw-frontmatter {
  raw-frontmatter.typst_arguments
} else {
  (:) // Empty dict — safe for templates with all-default named params
}

#show: doc => my-template(..typst-args, doc)

// Only `title` and `author` reach the function. Typst never sees `tags` etc.
Hello, world!
