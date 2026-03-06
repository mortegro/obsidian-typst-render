
#import "@local/concept:0.0.1": concept
#import "@preview/cmarker:0.1.8": render

// Mock frontmatter as if it came from JSON
#let frontmatter = (
  typst_arguments: (
    title: "Compat Test",
    subtitle: "Verifying Plugin Logic",
    author: "Automated Test",
    date: "2024-05-20",
  )
)

// Simulate the wrapper logic
#show: doc => {
  if "typst_arguments" in frontmatter {
     concept(..frontmatter.typst_arguments, doc)
  } else {
     concept(
        frontmatter: frontmatter,
        doc,
      )
  }
}

// Mock content
#let content = "
# Introduction
This is a verification test for the plugin wrapper logic.
"

#render(content, smart-punctuation: true, h1-level: 1)
