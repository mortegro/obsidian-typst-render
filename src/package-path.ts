import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

export interface ResolvedPackagePath {
    /** The single directory to pass to `typst compile --package-path`, or undefined if none exist. */
    packagePath: string | undefined;
    /** Call this after compilation to remove the temp staging directory (no-op when no merge was needed). */
    cleanup: () => Promise<void>;
}

/**
 * Resolve multiple package directories into a single path for Typst's `--package-path`.
 *
 * Typst only accepts ONE `--package-path` directory (no separators, no repeated flags).
 * When multiple source directories exist we merge them into a temporary staging directory
 * by copying in lowest-priority-first order so that higher-priority sources overwrite.
 *
 * @param paths - Directories in priority order (index 0 = highest priority).
 */
export async function resolvePackagePath(paths: string[]): Promise<ResolvedPackagePath> {
    const existing = paths.filter(p => fs.existsSync(p));

    if (existing.length === 0) {
        return { packagePath: undefined, cleanup: async () => {} };
    }

    if (existing.length === 1) {
        return { packagePath: existing[0], cleanup: async () => {} };
    }

    // Multiple directories exist — merge into a temp staging dir.
    // Copy in reverse order (lowest priority first) so higher-priority entries overwrite.
    const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), 'typst-pkg-'));

    for (const dir of existing.slice().reverse()) {
        fs.cpSync(dir, stagingDir, { recursive: true, force: true });
    }

    return {
        packagePath: stagingDir,
        cleanup: async () => {
            try {
                await fs.promises.rm(stagingDir, { recursive: true, force: true });
            } catch {
                // Ignore cleanup errors
            }
        },
    };
}
