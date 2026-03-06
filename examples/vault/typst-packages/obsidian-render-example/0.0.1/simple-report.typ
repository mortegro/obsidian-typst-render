// simple-report.typ — a clean, minimal report template
// for the obsidian-render-example package.
// Works with any standard named arguments passed via typst_arguments.

#let simple-report(
  title: "Untitled Report",
  subtitle: none,
  author: none,
  date: none,
  abstract: none,
  doc,
) = {
  set page(
    paper: "a4",
    margin: (x: 2.5cm, y: 3cm),
    header: context {
      if counter(page).get().first() > 1 {
        set text(size: 9pt, fill: luma(130))
        title
        h(1fr)
        counter(page).display("1 / 1", both: true)
        line(length: 100%, stroke: 0.4pt + luma(180))
      }
    },
    footer: context {
      if counter(page).get().first() > 1 {
        set text(size: 9pt, fill: luma(130))
        line(length: 100%, stroke: 0.4pt + luma(180))
        if author != none { author }
        h(1fr)
        date
      }
    },
  )

  set text(font: "Liberation Serif", size: 11pt, lang: "en")
  set par(justify: true, leading: 0.75em)
  show heading.where(level: 1): h => {
    pagebreak(weak: true)
    v(1em, weak: true)
    block(text(size: 14pt, weight: "bold", h.body))
    v(0.4em, weak: true)
  }

  // ── Title page ──────────────────────────────────────────
  align(center + horizon)[
    #text(size: 26pt, weight: "bold", title)
    #if subtitle != none {
      v(0.5em)
      text(size: 14pt, fill: luma(80), subtitle)
    }
    #v(2em)
    #if author != none { text(size: 13pt, author) }
    #if date != none {
      v(0.5em)
      text(size: 11pt, fill: luma(100), date)
    }
    #if abstract != none {
      v(3em)
      rect(width: 80%, inset: 1em, radius: 4pt, fill: luma(240))[
        #text(size: 10pt, style: "italic", [*Abstract* — #abstract])
      ]
    }
  ]

  pagebreak()
  counter(page).update(1)
  doc
}
