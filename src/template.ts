/** Version of the cmarker package used for markdown rendering inside Typst. */
export const CMARKER_VERSION = '0.1.8';

/**
 * Validates a Typst package specifier (e.g. `@local/obsidian-render-example:0.0.1`).
 * Allows `@namespace/name:major.minor.patch`.
 */
const PACKAGE_PATTERN = /^@[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*:\d+\.\d+\.\d+$/;

/**
 * Validates a Typst identifier used as a function name.
 * Typst identifiers may contain letters, digits, and hyphens but must start with a letter.
 */
const IDENTIFIER_PATTERN = /^[a-zA-Z][a-zA-Z0-9-]*$/;

export function generateWrapper(opts: {
  typstPackage: string;
  typstFunction: string;
  rootPath: string;
  sourceFilePath: string;
}): string {
  // Guard against code injection via frontmatter values
  if (!PACKAGE_PATTERN.test(opts.typstPackage)) {
    throw new Error(
      `Invalid Typst package specifier: "${opts.typstPackage}". ` +
      `Expected format: @namespace/name:major.minor.patch`
    );
  }
  if (!IDENTIFIER_PATTERN.test(opts.typstFunction)) {
    throw new Error(
      `Invalid Typst function name: "${opts.typstFunction}". ` +
      `Must start with a letter and contain only letters, digits, or hyphens.`
    );
  }

  // Ensure sourceFilePath starts with / (relative to Typst --root)
  const sourcePath = opts.sourceFilePath.startsWith('/') ? opts.sourceFilePath : '/' + opts.sourceFilePath;

  return `\
#import "${opts.typstPackage}": ${opts.typstFunction}
#import "@preview/cmarker:${CMARKER_VERSION}": render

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

// cmarker's eval() runs in the cmarker package context, so image() paths
// resolve relative to cmarker's package dir — not the vault root.
// We pre-read image bytes from the wrapper (which lives at --root) and inject
// a custom image function via scope that serves the pre-loaded data.
#let _img-regex = regex("!\\[([^\\]]*)\\]\\((/[^)]+)\\)")
#let _body = remove-frontmatter(content)
// Merge h6 headings with the following paragraph into a single run-in line.
#let _body = _body.replace(regex("(?m)^###### (.+?)\\n+"), m => "*[" + m.captures.at(0) + "]* ")
#let _img-cache = {
  let cache = (:)
  for m in _body.matches(_img-regex) {
    let src = m.captures.at(1)
    if src not in cache {
      cache.insert(src, read(src, encoding: none))
    }
  }
  cache
}
#let _vault-image(src, alt: none, ..args) = {
  if src in _img-cache {
    image(bytes(_img-cache.at(src)), alt: alt, ..args)
  } else {
    image(src, alt: alt, ..args)
  }
}

#render(_body, smart-punctuation: true, h1-level: 1, scope: (image: _vault-image))
`;
}
