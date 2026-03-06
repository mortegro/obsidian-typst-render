import { execFile } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);

export async function compileTypst(opts: {
    typstPath: string;
    wrapperContent: string;
    outputPath: string;
    rootPath: string;
    frontmatterJson: string;
    packagePath?: string;
}): Promise<{ success: boolean; stderr: string }> {

    // Create a temporary wrapper file
    // We'll place it in the rootPath to ensure relative imports (if any) work as expected
    // but to avoid cluttering the vault, we might want to put it in a hidden folder or temp.
    // However, Typst's --root limits access. If we put it in /tmp, it might not be able to read files in rootPath if rootPath is not a parent of /tmp (which it isn't).
    // So wrapper MUST be inside rootPath or we must allow reading outside root.
    // Safest is to put it in rootPath with a hidden name.

    const wrapperPath = path.join(opts.rootPath, '.typst-wrapper-' + Date.now() + '.typ');

    try {
        await writeFileAsync(wrapperPath, opts.wrapperContent);

        const args = [
            'compile',
            wrapperPath,
            opts.outputPath,
            '--root', opts.rootPath,
            '--input', `frontmatter=${opts.frontmatterJson}`,
        ];

        if (opts.packagePath) {
            args.push('--package-path', opts.packagePath);
        }

        await execFileAsync(opts.typstPath, args);

        return { success: true, stderr: '' };

    } catch (error: any) {
        return { success: false, stderr: error.stderr || error.message };
    } finally {
        // Cleanup wrapper
        try {
            await unlinkAsync(wrapperPath);
        } catch (e) {
            // Ignore cleanup errors
        }
    }
}
