#import "@preview/wordometer:0.1.4": extract-text, total-characters, total-words, word-count

#let gutachten(
  frontmatter: (
    gericht: (
      name: "",
      strasse: "",
      ort: "",
      richter: "",
    ),
    patient: (
      name: "",
      vorname: "",
      strasse: "",
      ort: "",
      geburtsdatum: "",
    ),
    verfahren: (
      aktenzeichen: "",
      beweisbeschluss: "",
    ),
    date: "",
    unterschrift: false,
  ),
  ..args,
  doc,
) = [

  // Page settings
  #set page(
    paper: "a4",
    margin: (left: 2.5cm, right: 2.5cm, y: 3cm),
  )

  // Anschläge zählen
  #let count-anschlaege(body) = {
    let a = extract-text(body)
    state("anschlaege").update(a.len())
    body
  }
  #show: count-anschlaege

  // Text settings
  #set text(
    font: "Source Sans Pro",
    size: 12.4pt,
    lang: "de",
  )

  // List settings
  #set list(marker: [--])

  // Unterschrift
  #let unterschrift(frontmatter) = [
    #pad(top: 4cm, bottom: 2cm, align(center)[

      #if (frontmatter.at("unterschrift", default: false)) [
        #image("unterschrift.jpg", width: 4cm)
      ]
      #par(leading: 1em)[
        *Matthias Bolz* \
        Facharzt für Kinder- und \
        Jugendpsychiatrie und Psychotherapie  \
      ]
    ])
  ]

  // Text for header and footer
  #let hf-text(el) = text(size: 11pt, el)

  // TITLE PAGE
  #let titlepage(frontmatter) = {
    set par(leading: 0.5em)
    page(
      header-ascent: -1cm,
      header: text(size: 11pt, grid(
        columns: (1fr, 1fr),
        align(left + top)[
          Matthias Bolz \
          Facharzt für Kinder- und Jugend- \
          psychiatrie und Psychotherapie  \
        ],
        align(right + top)[
          ecsplico U.G. haftungsbeschränkt \
          Rudelsdorfer Str. 17 \
          07613 Heideland \
          #link("mailto:ecsplico@gmail.com")
        ],
      )),
      footer: none,
      align(left, [
        #v(3cm)
        #grid(
          columns: (1fr, 1fr),
          align(left)[
            Dem \
            #frontmatter.gericht.at("name", default: "") \
            #frontmatter.verfahren.at("richter", default: "") \
            #frontmatter.gericht.at("strasse", default: "") \
            #frontmatter.gericht.at("ort", default: "") \
          ],
          align(right)[
            *#frontmatter.verfahren.at("aktenzeichen", default: "")* \
            #frontmatter.at("datum", default: "") \
          ],
        )
        #v(4cm)
        #set par(leading: 1.2em)
        erstatte ich, gemäß des Beweisbeschlusses vom #frontmatter.verfahren.at("beweisbeschluss", default: ""), über
        #pad(top: 2cm, bottom: 2cm, align(center)[
          #frontmatter.patient.at("name", default: ""), #frontmatter.patient.at("vorname", default: "") \
          geb. #frontmatter.patient.at("geburtsdatum", default: "") \
          #frontmatter.patient.at("strasse", default: "") \
          #frontmatter.patient.at("ort", default: "") \
        ])
        nachstehendes wissenschaftlich begründetes, entwicklungspsychologisch orientiertes kinder- und jugendpsychiatrische Sachverständigengutachten.
      ]),
    )
  }

  // Page settings: header and footer
  #set page(
    header: hf-text[
      #frontmatter.patient.at("name", default: ""), #frontmatter.patient.at("vorname", default: "") (\*#frontmatter.patient.at("geburtsdatum", default: ""))
      #h(1fr)
      #frontmatter.verfahren.at("aktenzeichen", default: "")
      #line(length: 100%)
    ],
    footer: hf-text[
      #line(length: 100%)
      #v(0.2cm)
      Matthias Bolz, Facharzt für Kinder- und Jugendpsychiatrie und Psychotherapie
      #h(1fr)
      #context counter(page).display("1")
    ],
  )

  // Settings for paragraph
  #set par(justify: true, leading: 1.2em, linebreaks: "optimized")
  #show par: it => {
    v(2.8%, weak: true)
    it
  }

  // Set numbering style for headings
  #set heading(numbering: "1.1.1.1.a")
  #show heading: it => {
    // --- LEVEL 1 HEADING ---
    if it.level == 1 {
      pagebreak(weak: true)
      v(1.5em, weak: true)
      block(sticky: true)[
        // --- FIX: Nur nummerieren, wenn numbering nicht "none" ist ---
        #if it.numbering != none {
          counter(heading).display()
          h(0.3em)
        }
        #it.body
      ]
      // --- OTHER HEADINGS (Levels 2-6) ---
    } else {
      // This is the core logic to prevent headings in the last 5cm of a page.
      // 1. Create an unbreakable block of 5cm. If it doesn't fit, it moves to the next page.
      block(height: 5cm, breakable: false)
      // 2. Use negative space to pull the actual content back up.
      v(-5cm)

      // Now, create the actual heading inside a sticky block to keep it with the next paragraph.
      block(sticky: true)[
        // --- Pleasing Spacing ABOVE the heading ---
        // More space for more important headings.
        #if it.level == 2 {
          v(2.2em, weak: true)
        } else {
          v(1.6em, weak: true)
        }

        // --- Heading Formatting (your original logic) ---
        #if it.numbering != none and it.level < 4 {
          counter(heading).display()
          h(0.3em)
          it.body
        } else if (it.level == 4) {
          counter(heading).display()
          h(0.3em)
          it.body
        } else if (it.level == 5) {
          counter(heading).display().split(".").last() + ") "
          h(0.3em)
          it.body
        } else if (it.level == 6) {
          set text(style: "italic", weight: "regular")
          "[" + it.body + "] "
        } else {
          it.body
        }

        // --- Pleasing Spacing BELOW the heading ---
        // Less space below than above to group it with its content.
        #v(0.4em, weak: true)
      ]
    }
  }

  #show outline.entry.where(level: 1): set text(weight: "semibold")
  #show outline: set heading(numbering: none)

  // Hanging indent for biblography
  #show bibliography: set par(hanging-indent: 1em)

  #titlepage(frontmatter)
  #pagebreak()
  #counter(page).update(1)
  #outline(title: auto, depth: 3)
  #pagebreak()
  #doc
  #pagebreak()
  // #bibliography("zotero.bib", title: auto, style: "annual-reviews-author-date")
  #unterschrift(frontmatter)
  #align(right)[Anschläge: <anschlaege> #context { state("anschlaege").at(here()) }]
]
