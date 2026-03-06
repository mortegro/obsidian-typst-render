#let mytemplate(title: "Default", author: "Default", body) = [
  #title
  #author
  #body
]

#let frontmatter = (
  title: "My Title",
  author: "My Author",
  extra_key: "This should cause an error",
  tags: ("a", "b")
)

#show: doc => mytemplate(..frontmatter, doc)

Hello world
