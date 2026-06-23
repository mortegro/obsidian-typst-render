import { describe, it, expect } from 'vitest';
import { buildVaultFileMap, resolveImages } from './image-resolver';

// ── Fixtures ────────────────────────────────────────────────────────────────

const sampleFiles = [
    { name: 'photo.jpg', path: 'Assets/photos/photo.jpg' },
    { name: 'logo.png', path: 'Assets/logo.png' },
    { name: 'diagram.svg', path: 'Diagrams/diagram.svg' },
    // Duplicate basename — first entry should win
    { name: 'chart.png', path: 'Charts/v1/chart.png' },
    { name: 'chart.png', path: 'Charts/v2/chart.png' },
];

const fileMap = buildVaultFileMap(sampleFiles);

// ── buildVaultFileMap ────────────────────────────────────────────────────────

describe('buildVaultFileMap', () => {
    it('maps basename (lowercase) to vault-absolute path', () => {
        expect(fileMap.get('photo.jpg')).toBe('/Assets/photos/photo.jpg');
        expect(fileMap.get('logo.png')).toBe('/Assets/logo.png');
    });

    it('is case-insensitive on the key', () => {
        const map = buildVaultFileMap([{ name: 'MyImage.PNG', path: 'pics/MyImage.PNG' }]);
        expect(map.get('myimage.png')).toBe('/pics/MyImage.PNG');
    });

    it('first entry wins on duplicate basenames', () => {
        expect(fileMap.get('chart.png')).toBe('/Charts/v1/chart.png');
    });
});

// ── resolveImages ────────────────────────────────────────────────────────────

describe('resolveImages — Obsidian wiki embeds', () => {
    it('replaces ![[filename]] with standard markdown image + resolved path', () => {
        const input = 'Some text\n\n![[photo.jpg]]\n\nMore text';
        const output = resolveImages(input, fileMap);
        expect(output).toContain('![photo.jpg](/Assets/photos/photo.jpg)');
        expect(output).not.toContain('![[');
    });

    it('replaces ![[filename|alt]] using the provided alt text', () => {
        const input = '![[logo.png|Company Logo]]';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Company Logo](/Assets/logo.png)');
    });

    it('leaves wiki embed unchanged if file is not found in vault', () => {
        const input = '![[unknown.jpg]]';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![[unknown.jpg]]');
    });

    it('handles multiple wiki embeds in one document', () => {
        const input = '![[photo.jpg]]\n![[logo.png]]';
        const output = resolveImages(input, fileMap);
        expect(output).toContain('![photo.jpg](/Assets/photos/photo.jpg)');
        expect(output).toContain('![logo.png](/Assets/logo.png)');
    });
});

describe('resolveImages — standard markdown images', () => {
    it('resolves bare filename', () => {
        const input = '![My Photo](photo.jpg)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![My Photo](/Assets/photos/photo.jpg)');
    });

    it('resolves relative path (only basename used for lookup)', () => {
        const input = '![Diagram](some/relative/path/diagram.svg)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Diagram](/Diagrams/diagram.svg)');
    });

    it('leaves already vault-absolute paths unchanged', () => {
        const input = '![Logo](/Assets/logo.png)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Logo](/Assets/logo.png)');
    });

    it('leaves http URLs unchanged', () => {
        const input = '![Remote](https://example.com/image.png)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Remote](https://example.com/image.png)');
    });

    it('leaves https URLs unchanged', () => {
        const input = '![Secure](https://cdn.example.com/pic.jpg)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Secure](https://cdn.example.com/pic.jpg)');
    });

    it('leaves markdown image unchanged if file is not found', () => {
        const input = '![Ghost](ghost.png)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Ghost](ghost.png)');
    });
});

describe('resolveImages — edge cases', () => {
    it('handles empty content', () => {
        expect(resolveImages('', fileMap)).toBe('');
    });

    it('handles content with no images', () => {
        const input = '# Hello\n\nJust text, no images here.';
        expect(resolveImages(input, fileMap)).toBe(input);
    });

    it('does not double-process: wiki embed converted to MD is not re-matched', () => {
        // After ![[photo.jpg]] → ![photo.jpg](/Assets/photos/photo.jpg)
        // The second pass must NOT alter the /Assets/... path
        const input = '![[photo.jpg]]';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![photo.jpg](/Assets/photos/photo.jpg)');
        // run again to confirm idempotency
        expect(resolveImages(output, fileMap)).toBe('![photo.jpg](/Assets/photos/photo.jpg)');
    });

    it('is case-insensitive for image filename lookup', () => {
        const input = '![Logo](LOGO.PNG)';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('![Logo](/Assets/logo.png)');
    });

    it('does not resolve image references inside inline code', () => {
        const input = 'Use `![[photo.jpg]]` to embed images.';
        expect(resolveImages(input, fileMap)).toBe(input);
    });

    it('does not resolve image references inside fenced code blocks', () => {
        const input = '```\n![[photo.jpg]]\n![alt](logo.png)\n```';
        expect(resolveImages(input, fileMap)).toBe(input);
    });

    it('resolves images outside code but preserves code spans', () => {
        const input = 'See `![[photo.jpg]]` syntax:\n\n![[logo.png]]';
        const output = resolveImages(input, fileMap);
        expect(output).toBe('See `![[photo.jpg]]` syntax:\n\n![logo.png](/Assets/logo.png)');
    });
});
