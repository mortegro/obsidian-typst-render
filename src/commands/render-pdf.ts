import { App, MarkdownView, Notice, FileSystemAdapter } from 'obsidian';
import * as path from 'path';
import { parseFrontmatter } from '../frontmatter';
import { generateWrapper } from '../template';
import { compileTypst } from '../compiler';
import type TypstRenderPlugin from '../../main';
// @ts-ignore
import { shell } from 'electron';

export async function renderToPdf(plugin: TypstRenderPlugin, view: MarkdownView) {
    const file = view.file;
    if (!file) return;

    new Notice(`Rendering ${file.basename} to PDF...`);

    try {
        // Get vault root path
        let adapter = plugin.app.vault.adapter;
        if (!(adapter instanceof FileSystemAdapter)) {
            new Notice('Typst Render only works on desktop with file system adapter');
            return;
        }
        const vaultRoot = adapter.getBasePath();

        // Read file content
        const content = await plugin.app.vault.read(file);

        // Parse inputs
        const { typstPackage, typstFunction, frontmatter, body } = parseFrontmatter(content, {
            package: plugin.settings.defaultPackage,
            function: plugin.settings.defaultFunction
        });

        // Generate wrapper
        const sourceFilePath = file.path; // relative to vault root

        const wrapperContent = generateWrapper({
            typstPackage,
            typstFunction,
            rootPath: vaultRoot,
            sourceFilePath: sourceFilePath
        });

        // Prepare paths
        const folder = file.parent ? file.parent.path : '/';
        const outputName = file.basename + '.pdf';
        // Output in the same folder as source
        const relativeOutputPath = path.join(folder, outputName);

        const absoluteOutputPath = path.join(vaultRoot, relativeOutputPath);

        // JSON stringify frontmatter
        const frontmatterJson = JSON.stringify(frontmatter);

        const packagePath = path.join(vaultRoot, 'typst-packages');

        // Compile
        const result = await compileTypst({
            typstPath: plugin.settings.typstPath,
            wrapperContent,
            outputPath: absoluteOutputPath,
            rootPath: vaultRoot,
            frontmatterJson,
            packagePath
        });

        if (result.success) {
            new Notice('PDF rendered successfully!');
            // Open the PDF
            shell.openPath(absoluteOutputPath);
        } else {
            new Notice('Typst compilation failed. See console for details.');
            console.error('Typst Error:', result.stderr);

            // Show error in a modal maybe?
            new Notice(`Error: ${result.stderr.substring(0, 200)}...`);
        }

    } catch (e) {
        new Notice('Error rendering PDF: ' + e);
        console.error(e);
    }
}
