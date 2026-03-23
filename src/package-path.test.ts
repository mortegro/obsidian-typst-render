import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { resolvePackagePath } from './package-path';

let tmpDirs: string[] = [];

function makeTmpDir(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'typst-pkg-test-'));
    tmpDirs.push(dir);
    return dir;
}

afterEach(() => {
    for (const dir of tmpDirs) {
        try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
    tmpDirs = [];
});

describe('resolvePackagePath', () => {
    it('returns undefined when no paths exist', async () => {
        const { packagePath, cleanup } = await resolvePackagePath([
            '/nonexistent/path-a',
            '/nonexistent/path-b',
        ]);
        expect(packagePath).toBeUndefined();
        await cleanup(); // should not throw
    });

    it('returns the single existing path without creating a staging dir', async () => {
        const dir = makeTmpDir();
        fs.mkdirSync(path.join(dir, 'local', 'pkg', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(dir, 'local', 'pkg', '0.0.1', 'lib.typ'), '#let x = 1');

        const { packagePath, cleanup } = await resolvePackagePath([
            '/nonexistent',
            dir,
        ]);
        expect(packagePath).toBe(dir);
        await cleanup();
    });

    it('merges multiple directories — higher priority overwrites lower', async () => {
        const low = makeTmpDir();
        const high = makeTmpDir();

        // Low priority: has pkg-a and pkg-shared
        fs.mkdirSync(path.join(low, 'local', 'pkg-a', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(low, 'local', 'pkg-a', '0.0.1', 'lib.typ'), 'low-a');
        fs.mkdirSync(path.join(low, 'local', 'pkg-shared', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(low, 'local', 'pkg-shared', '0.0.1', 'lib.typ'), 'low-shared');

        // High priority: has pkg-b and pkg-shared (should overwrite)
        fs.mkdirSync(path.join(high, 'local', 'pkg-b', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(high, 'local', 'pkg-b', '0.0.1', 'lib.typ'), 'high-b');
        fs.mkdirSync(path.join(high, 'local', 'pkg-shared', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(high, 'local', 'pkg-shared', '0.0.1', 'lib.typ'), 'high-shared');

        // high = index 0 = highest priority
        const { packagePath, cleanup } = await resolvePackagePath([high, low]);

        expect(packagePath).toBeDefined();
        // Both packages present
        expect(fs.existsSync(path.join(packagePath!, 'local', 'pkg-a', '0.0.1', 'lib.typ'))).toBe(true);
        expect(fs.existsSync(path.join(packagePath!, 'local', 'pkg-b', '0.0.1', 'lib.typ'))).toBe(true);

        // Shared package should have high-priority content
        const sharedContent = fs.readFileSync(
            path.join(packagePath!, 'local', 'pkg-shared', '0.0.1', 'lib.typ'),
            'utf8'
        );
        expect(sharedContent).toBe('high-shared');

        await cleanup();
        // Staging dir should be removed
        expect(fs.existsSync(packagePath!)).toBe(false);
    });

    it('skips nonexistent paths in the list', async () => {
        const dir = makeTmpDir();
        fs.mkdirSync(path.join(dir, 'local', 'pkg', '0.0.1'), { recursive: true });
        fs.writeFileSync(path.join(dir, 'local', 'pkg', '0.0.1', 'lib.typ'), 'content');

        const { packagePath, cleanup } = await resolvePackagePath([
            '/nonexistent-1',
            dir,
            '/nonexistent-2',
        ]);
        // Only one exists → returned directly, no merge
        expect(packagePath).toBe(dir);
        await cleanup();
    });
});
