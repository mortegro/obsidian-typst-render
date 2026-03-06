#let standard_template(title: none, author: none, doc) = [
  Title is: #title
  Author is: #author
  #doc
]

#let frontmatter = (
  "title": "A Title",
  "author": "Matthias",
)

#show: doc => standard_template(frontmatter: frontmatter, doc)
Hello world
