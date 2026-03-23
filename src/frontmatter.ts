import { load } from 'js-yaml';

export interface TypstFrontmatter {
    typstPackage: string;
    typstFunction: string;
    /** The full raw frontmatter dict (includes typst-template, typst-function, typst_arguments, etc.) */
    frontmatter: Record<string, unknown>;
    /** Contents of the `typst_arguments` sub-key — the only keys passed to the Typst template function */
    typstArguments: Record<string, unknown>;
    body: string;
}

export function parseFrontmatter(
    content: string,
    defaults: { package: string; function: string }
): TypstFrontmatter {
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
    const match = content.match(frontmatterRegex);

    if (!match) {
        return {
            typstPackage: defaults.package,
            typstFunction: defaults.function,
            frontmatter: {},
            typstArguments: {},
            body: content,
        };
    }

    const frontmatterString = match[1];
    const body = content.replace(frontmatterRegex, '');
    let parsedFrontmatter: Record<string, unknown> = {};

    try {
        const loaded = load(frontmatterString);
        if (typeof loaded === 'object' && loaded !== null) {
            parsedFrontmatter = loaded as Record<string, unknown>;
        }
    } catch (e) {
        console.error('Failed to parse frontmatter:', e);
    }

    // `typst-template` is the canonical key; `typst-package` is a deprecated alias.
    const typstPackage =
        (parsedFrontmatter['typst-template'] as string) ||
        (parsedFrontmatter['typst-package'] as string) ||
        defaults.package;

    const typstFunction = (parsedFrontmatter['typst-function'] as string) || defaults.function;

    // Extract the nested typst_arguments — these are the ONLY keys forwarded to the template function.
    const rawArgs = parsedFrontmatter['typst_arguments'];
    const typstArguments: Record<string, unknown> =
        typeof rawArgs === 'object' && rawArgs !== null && !Array.isArray(rawArgs)
            ? (rawArgs as Record<string, unknown>)
            : {};

    return {
        typstPackage,
        typstFunction,
        frontmatter: parsedFrontmatter,
        typstArguments,
        body,
    };
}
