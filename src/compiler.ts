import { execFile } from 'child_process';
import { randomUUID } from 'crypto';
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

    // Wrapper MUST live inside rootPath because Typst's --root limits filesystem access.
    const wrapperPath = path.join(opts.rootPath, `.typst-wrapper-${randomUUID()}.typ`);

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
