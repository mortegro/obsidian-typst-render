#let concept(title: none, author: none, doc) = [
  Title is: #title
  Author is: #author
  #doc
]

#let frontmatter = (
  "title": "A Title",
  "author": "Matthias",
  "tags": ("test", "tag"),
  "obsidian_extras": true
)

#show: doc => concept(..frontmatter, doc)
Hello world
