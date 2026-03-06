$if(template)$
#import "$template$.typ": conf
$else$
$template.typst()$
$endif$
#import "@preview/cmarker:0.1.6": render

#let remove-frontmatter(content) = {
  // Define a regular expression to match the frontmatter.
  // - `^`: Asserts the position at the start of the string.
  // - `---`: Matches the literal opening delimiter.
  // - `\n`: Matches the newline after the opening delimiter.
  // - `(.|\n)*?`: Lazily matches any character (including newlines)
  //   between the delimiters. This is the frontmatter content.
  // - `\n---\n`: Matches the newline, the closing delimiter, and the
  //   final newline that separates it from the main content.
  let frontmatter-regex = regex("^---\n(.|\n)*?\n---\n")

  // Replace the first match of the regex with an empty string.
  // If the pattern is not found, `replace` returns the original
  // string, which is the desired behavior.
  return content.replace(frontmatter-regex, "")
}

#let relativize-path(sourcefile, vaultPath) = {
  // Check if the sourcefile path begins with the vaultPath.
  if sourcefile.starts-with(vaultPath) {
    // If it does, slice the string to get the part of the path
    // that comes after the vaultPath.
    let remaining-path = sourcefile.slice(vaultPath.len())

    // Prepend ".." to the remaining path to create the relative path.
    return ".." + remaining-path
  }

  // If the sourcefile is not located within the vaultPath,
  // return the original sourcefile path unchanged.
  return sourcefile
}

// Typst conversion of $sourcefile$
// vault directory is $vaultPath$
//
//
// #let std-cite = cite
// #let cite(c) = std-cite(label(c))


#let cite(c) = ref(label(c))

#show: doc => conf(
  frontmatter: json.decode(`$meta-json$`.text),
  doc,
)

#render(remove-frontmatter(read(relativize-path("$sourcefile$", "$vaultPath$"))))
