---
typst-template: "@local/obsidian-render-example:0.0.2"
typst-function: "simple-report"
typst_arguments:
  title: "Image Embedding Test"
  author: "Test Author"
tags:
  - test
  - images
---

= Embedded Images

This document tests that Obsidian wiki-style image embeds render correctly in the Typst PDF output.

== Wiki Embed

Below is an image embedded with Obsidian's `![[image]]` syntax:

![[speaker-photo.png]]

== Wiki Embed with Alt Text

The same image with custom alt text:

![[speaker-photo.png|Speaker Portrait]]

== Markdown Image

Standard markdown image syntax:

![A portrait photo](speaker-photo.png)

== Conclusion

If all three images above are visible in the PDF, the image resolution pipeline works correctly.
