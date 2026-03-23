import { describe, it, expect } from 'vitest';
import { parseFrontmatter } from './frontmatter';

describe('parseFrontmatter', () => {
    const defaults = { package: 'default-pkg', function: 'default-func' };

    it('extracts typst-template key (canonical) and function from frontmatter', () => {
        const input = `---
typst-template: "@local/my-pkg:0.1.0"
typst-function: "my-func"
title: "Hello"
---
# Content`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstPackage).toBe('@local/my-pkg:0.1.0');
        expect(result.typstFunction).toBe('my-func');
        expect(result.frontmatter['title']).toBe('Hello');
        expect(result.body.trim()).toBe('# Content');
    });

    it('supports deprecated typst-package as a fallback alias', () => {
        const input = `---
typst-package: "@local/legacy-pkg:0.0.1"
typst-function: "legacy-func"
---
Body`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstPackage).toBe('@local/legacy-pkg:0.0.1');
        expect(result.typstFunction).toBe('legacy-func');
    });

    it('typst-template takes priority over typst-package when both are present', () => {
        const input = `---
typst-template: "@local/new-pkg:1.0.0"
typst-package: "@local/old-pkg:0.0.1"
typst-function: "fn"
---
`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstPackage).toBe('@local/new-pkg:1.0.0');
    });

    it('extracts typst_arguments into typstArguments field', () => {
        const input = `---
typst-template: "@local/ieee:1.0.0"
typst-function: "ieee"
tags:
  - research
  - paper
typst_arguments:
  title: "My Paper"
  authors:
    - name: "Alice"
    - name: "Bob"
---
# Abstract`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstArguments).toEqual({
            title: 'My Paper',
            authors: [{ name: 'Alice' }, { name: 'Bob' }],
        });
        // tags must NOT leak into typstArguments
        expect(result.typstArguments).not.toHaveProperty('tags');
    });

    it('returns empty typstArguments when typst_arguments key is absent', () => {
        const input = `---
typst-template: "@local/pkg:1.0.0"
typst-function: "fn"
title: "Just a title at top level"
---
Body`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstArguments).toEqual({});
    });

    it('uses defaults when values are missing', () => {
        const input = `---
title: "Just Title"
---
Body`;

        const result = parseFrontmatter(input, defaults);

        expect(result.typstPackage).toBe('default-pkg');
        expect(result.typstFunction).toBe('default-func');
    });

    it('handles missing frontmatter', () => {
        const input = 'Just content';
        const result = parseFrontmatter(input, defaults);

        expect(result.typstPackage).toBe('default-pkg');
        expect(result.typstFunction).toBe('default-func');
        expect(result.frontmatter).toEqual({});
        expect(result.typstArguments).toEqual({});
        expect(result.body).toBe('Just content');
    });

    it('parses nested objects in typst_arguments correctly', () => {
        const input = `---
typst-template: "pkg"
typst-function: "fn"
typst_arguments:
  dataset:
    val: 1
    items:
      - a
      - b
---
`;
        const result = parseFrontmatter(input, defaults);
        expect(result.typstArguments).toEqual({
            dataset: {
                val: 1,
                items: ['a', 'b'],
            },
        });
    });

    it('handles Windows \\r\\n line endings', () => {
        const input = "---\r\ntypst-template: \"pkg\"\r\ntypst-function: \"fn\"\r\n---\r\nBody";
        const result = parseFrontmatter(input, defaults);
        expect(result.typstPackage).toBe('pkg');
        expect(result.typstFunction).toBe('fn');
        expect(result.body).toBe('Body');
    });

    it('handles frontmatter at EOF without trailing newline', () => {
        const input = "---\ntypst-template: \"pkg\"\n---";
        const result = parseFrontmatter(input, defaults);
        expect(result.typstPackage).toBe('pkg');
        expect(result.body).toBe('');
    });
});
