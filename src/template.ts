export function generateWrapper(opts: {
  typstPackage: string;
  typstFunction: string;
  rootPath: string;
  sourceFilePath: string;
}): string {
  // Ensure sourceFilePath starts with / (relative to Typst --root)
  const sourcePath = opts.sourceFilePath.startsWith('/') ? opts.sourceFilePath : '/' + opts.sourceFilePath;

  return `\
#import "${opts.typstPackage}": ${opts.typstFunction}
#import "@preview/cmarker:0.1.8": render

// Strip YAML frontmatter from the markdown source so cmarker only receives the body.
#let remove-frontmatter(content) = {
  let frontmatter-regex = regex("^---\\n(.|\\n)*?\\n---\\n")
  return content.replace(frontmatter-regex, "")
}

// Frontmatter is passed in as a JSON-encoded sys input from the TypeScript plugin.
#let frontmatter = json(bytes(sys.inputs.frontmatter))

// Extract typst_arguments — the only keys forwarded to the template function.
// If typst_arguments is absent the function receives only the document body (fine for
// templates that have all-default named parameters).
#let typst-args = if "typst_arguments" in frontmatter { frontmatter.typst_arguments } else { (:) }

#show: doc => ${opts.typstFunction}(..typst-args, doc)

// Read the markdown file, strip frontmatter, and render with cmarker.
#let content = read("${sourcePath}")
#render(remove-frontmatter(content), smart-punctuation: true, h1-level: 1)
`;
}
