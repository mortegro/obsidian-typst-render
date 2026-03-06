---
typst-template: "@local/obsidian-render-example:0.0.1"
typst-function: "gutachten"
typst_arguments:
  gericht:
    name: "Amtsgericht Teststadt"
    strasse: "Musterstraße 1"
    ort: "12345 Teststadt"
    richter: "Dr. Richter"
  patient:
    name: "Muster"
    vorname: "Max"
    strasse: "Patientenweg 12"
    ort: "54321 Wohnort"
    geburtsdatum: "01.01.2010"
  verfahren:
    aktenzeichen: "123/45"
    beweisbeschluss: "01.02.2024"
  datum: "20.02.2024"
  unterschrift: false
---

# 1. Fragestellung

Dies ist ein Beispiel für ein Gutachten, das mit dem `obsidian-render-example` Paket erstellt wurde.

## 1.1. Unterpunkt

Hier steht weiterer Text.

- Listenpunkt 1
- Listenpunkt 2

# 2. Diagnostik

```python
print("Code Block Test")
```
