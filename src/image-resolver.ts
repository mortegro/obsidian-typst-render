import * as path from 'path';

/**
 * A minimal file entry — only the fields we need.
 * This interface is compatible with Obsidian's TFile so we can pass
 * `app.vault.getFiles()` directly, but it's typed narrowly enough that
 * image-resolver.ts has no hard Obsidian API dependency (easier to test).
 */
export interface VaultFileEntry {
    name: string; // basename, e.g. "photo.jpg"
    path: string; // vault-relative path, e.g. "Assets/photos/photo.jpg"
}

/**
 * Build a lookup map: lowercase basename → vault-absolute path (leading /).
 *
 * When two files share the same basename the first one in the supplied list
 * wins. Obsidian returns files in a deterministic order (alphabetical by path)
 * so this gives predicable, repeatable resolution.
 *
 * @param files - list of vault files, e.g. app.vault.getFiles()
 */
export function buildVaultFileMap(files: VaultFileEntry[]): Map<string, string> {
    const map = new Map<string, string>();
    for (const file of files) {
        const key = file.name.toLowerCase();
        if (!map.has(key)) {
            // Store with leading slash so Typst treats it as vault-root-absolute
            map.set(key, '/' + file.path);
        }
    }
    return map;
}

/**
 * Resolve all image references inside `content` to vault-absolute paths.
 *
 * Handles four source patterns:
 *
 * 1. Obsidian wiki embed               ![[photo.jpg]]
 * 2. Obsidian wiki embed + display alt ![[photo.jpg|My Photo]]
 * 3. Standard markdown image           ![alt](photo.jpg)
 * 4. Standard markdown w/ relative src ![alt](subdir/photo.jpg)
 *
 * Already-absolute paths (starting with `/`) and URLs are left unchanged.
 *
 * @param content  - raw markdown text (may include YAML frontmatter)
 * @param fileMap  - map produced by buildVaultFileMap()
 * @returns        - markdown with image src attributes replaced
 */
export function resolveImages(content: string, fileMap: Map<string, string>): string {
    // ─── 0. Protect code spans & fenced blocks from image resolution ──────────
    // Replace them with placeholders, run image resolution, then restore.
    const codeSlots: string[] = [];
    const PLACEHOLDER = '\x00CODE';
    // Fenced code blocks (``` ... ```) and inline code (` ... `)
    content = content.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => {
        codeSlots.push(m);
        return PLACEHOLDER + (codeSlots.length - 1) + '\x00';
    });

    // ─── 1. Obsidian wiki embeds: ![[filename.ext]] or ![[filename.ext|alt]] ───
    // Must be handled before the standard-MD regex to avoid double-processing.
    content = content.replace(
        /!\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g,
        (match, rawFilename: string, rawAlt?: string) => {
            const filename = rawFilename.trim();
            const alt = (rawAlt ?? path.basename(filename)).trim();
            const resolved = lookup(filename, fileMap);
            if (resolved) {
                return `![${alt}](${resolved})`;
            }
            console.warn(`[typst-render] image not found in vault: ${filename}`);
            return match; // leave unchanged so the user sees the original text
        }
    );

    // ─── 2. Standard markdown images: ![alt](src) ────────────────────────────
    content = content.replace(
        /!\[([^\]]*)\]\(([^)]+)\)/g,
        (match, alt: string, src: string) => {
            // Skip already-absolute vault paths and URLs
            if (src.startsWith('/') || /^https?:\/\//i.test(src)) {
                return match;
            }
            // Resolve by basename (handles both bare "photo.jpg" and "subdir/photo.jpg")
            const basename = path.basename(src);
            const resolved = lookup(basename, fileMap);
            if (resolved) {
                return `![${alt}](${resolved})`;
            }
            console.warn(`[typst-render] image not found in vault: ${src}`);
            return match;
        }
    );

    // ─── 3. Restore code spans & fenced blocks ──────────────────────────────
    content = content.replace(/\x00CODE(\d+)\x00/g, (_, i) => codeSlots[Number(i)]);

    return content;
}

/** Case-insensitive basename lookup in the file map. */
function lookup(filename: string, fileMap: Map<string, string>): string | null {
    const key = path.basename(filename).toLowerCase();
    return fileMap.get(key) ?? null;
}
