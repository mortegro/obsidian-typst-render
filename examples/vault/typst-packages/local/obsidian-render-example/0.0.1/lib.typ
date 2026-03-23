// A very simple Typst report function
#let simple-report(
  title: "Undefined Title",
  subtitle: none,
  author: "Anonymous",
  date: datetime.today().display(),
  abstract: none,
  ..args,
  body,
) = {
  set document(title: title, author: author)
  set page(paper: "a4", margin: 2.5cm)
  set text(font: "Linux Libertine", size: 11pt)

  align(center)[
    #block(text(weight: 700, 1.75em, title))
    #v(1em, weak: true)
    #author \
    #date
  ]

  v(3em)

  // Justify the body text
  set par(justify: true)

  body
}

// An alias for gutachten which was the previous default
#let gutachten = simple-report
