---
typst-template: "@local/ecsplico:0.0.1"
typst-function: "rechnung"
typst_arguments:
  empfänger: "Firma Mustermann GmbH, Musterstr. 1, 04600 Altenburg"
  rechnungsdatum: "23. März 2026"
  rechnungsnummer: "2026-042"
  rechnungsposten:
    - description: "Beratung IT-Infrastruktur (8h)"
      price: 180
      quantity: 8
    - description: "Erstellung Konzeptdokument"
      price: 180
      quantity: 4
    - description: "Reisekosten (pauschal)"
      price: 45
      quantity: 2
  steuer: 0.19
tags:
  - ecsplico
  - rechnung
---

