#let standard_template(title: none, author: none, doc) = [
  Title is: #title
  Author is: #author
  #doc
]

#let frontmatter = (
  "tags": ("test",),
  "typst_arguments": (
    "title": "A Nested Title",
    "author": "Nested Author"
  )
)

#show: doc => standard_template(..frontmatter.typst_arguments, doc)
Hello world
