import { App, MarkdownView, Notice, FileSystemAdapter } from 'obsidian';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { parseFrontmatter } from '../frontmatter';
import { generateWrapper } from '../template';
import { compileTypst } from '../compiler';
import { buildVaultFileMap, resolveImages } from '../image-resolver';
import type TypstRenderPlugin from '../../main';
// @ts-ignore
import { shell } from 'electron';

const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);

export async function renderToPdf(
    plugin: TypstRenderPlugin,
    view: MarkdownView,
    pluginDir: string
) {
    const file = view.file;
    if (!file) return;

    new Notice(`Rendering ${file.basename} to PDF...`);

    // Temp file path — will hold image-resolved markdown, cleaned up in `finally`
    let processedSourcePath: string | null = null;

    try {
        // ── 1. Vault root ─────────────────────────────────────────────────────
        const adapter = plugin.app.vault.adapter;
        if (!(adapter instanceof FileSystemAdapter)) {
            new Notice('Typst Render only works on desktop with file system adapter');
            return;
        }
        const vaultRoot = adapter.getBasePath();

        // ── 2. Read & image-resolve source content ────────────────────────────
        const rawContent = await plugin.app.vault.read(file);

        const fileMap = buildVaultFileMap(plugin.app.vault.getFiles());
        const resolvedContent = resolveImages(rawContent, fileMap);

        // Write resolved markdown to a hidden temp file inside the vault root
        // so Typst (which is chroot'd to vaultRoot via --root) can read it.
        const tempFilename = `.typst-processed-${Date.now()}.md`;
        processedSourcePath = path.join(vaultRoot, tempFilename);
        await writeFileAsync(processedSourcePath, resolvedContent, 'utf8');

        // ── 3. Parse frontmatter ──────────────────────────────────────────────
        const { typstPackage, typstFunction, frontmatter } = parseFrontmatter(rawContent, {
            package: plugin.settings.defaultPackage,
            function: plugin.settings.defaultFunction,
        });

        // ── 4. Generate wrapper ───────────────────────────────────────────────
        // Point the wrapper at the temp processed file so cmarker sees
        // resolved image paths. The path is vault-root-relative.
        const wrapperContent = generateWrapper({
            typstPackage,
            typstFunction,
            rootPath: vaultRoot,
            sourceFilePath: tempFilename, // relative to vault root → becomes /tempFilename inside typst
        });

        // ── 5. Output path ────────────────────────────────────────────────────
        const folder = file.parent ? file.parent.path : '/';
        const absoluteOutputPath = path.join(vaultRoot, folder, file.basename + '.pdf');

        // ── 6. Build two-tier package path ────────────────────────────────────
        //   Priority (left = higher):
        //     vault/typst-packages  → vault-local, user-authored packages
        //     plugin/typst-packages → plugin-bundled fallback packages
        //     extraPackagePaths     → user-configured additional roots
        const possiblePaths: string[] = [];

        const extras = plugin.settings.extraPackagePaths
            .split(path.delimiter)
            .map(p => p.trim())
            .filter(Boolean);
        possiblePaths.push(...extras);
        possiblePaths.push(path.join(vaultRoot, 'typst-packages'));
        possiblePaths.push(path.join(pluginDir, 'typst-packages'));

        // Typst's --package-path accepts exactly ONE directory.
        // We find the first custom/local directory that actually exists and pass that.
        const packagePath = possiblePaths.find(p => fs.existsSync(p));

        // ── 7. Compile ────────────────────────────────────────────────────────
        const frontmatterJson = JSON.stringify(frontmatter);

        const result = await compileTypst({
            typstPath: plugin.settings.typstPath,
            wrapperContent,
            outputPath: absoluteOutputPath,
            rootPath: vaultRoot,
            frontmatterJson,
            packagePath,
        });

        if (result.success) {
            new Notice('PDF rendered successfully!');
            shell.openPath(absoluteOutputPath);
        } else {
            new Notice('Typst compilation failed. See console for details.');
            console.error('Typst Error:', result.stderr);
            new Notice(`Error: ${result.stderr.substring(0, 200)}...`);
        }

    } catch (e) {
        new Notice('Error rendering PDF: ' + e);
        console.error(e);
    } finally {
        // Clean up temp processed markdown file
        if (processedSourcePath) {
            try {
                await unlinkAsync(processedSourcePath);
            } catch {
                // Ignore cleanup errors
            }
        }
    }
}
