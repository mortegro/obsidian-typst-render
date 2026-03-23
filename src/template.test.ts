import { describe, it, expect } from 'vitest';
import { generateWrapper, CMARKER_VERSION } from './template';

describe('generateWrapper', () => {
    const opts = {
        typstPackage: '@local/pkg:1.0.0',
        typstFunction: 'render-func',
        rootPath: '/vault',
        sourceFilePath: 'folder/note.md',
    };

    it('imports the correct package and function', () => {
        const result = generateWrapper(opts);
        expect(result).toContain('#import "@local/pkg:1.0.0": render-func');
        expect(result).toContain(`#import "@preview/cmarker:${CMARKER_VERSION}": render`);
    });

    it('decodes frontmatter from sys.inputs', () => {
        const result = generateWrapper(opts);
        expect(result).toContain('#let frontmatter = json(bytes(sys.inputs.frontmatter))');
    });

    it('uses typst_arguments unpack pattern — the only robust approach', () => {
        const result = generateWrapper(opts);
        // Must unpack typst_arguments, NOT spread the whole frontmatter
        expect(result).toContain('#let typst-args = if "typst_arguments" in frontmatter { frontmatter.typst_arguments } else { (:) }');
        expect(result).toContain('#show: doc => render-func(..typst-args, doc)');
    });

    it('does NOT pass the entire frontmatter dict as an argument (broken pattern)', () => {
        const result = generateWrapper(opts);
        // The old broken fallback must be gone
        expect(result).not.toContain('frontmatter: frontmatter');
    });

    it('prepends / to the source path when reading', () => {
        const result = generateWrapper(opts);
        expect(result).toContain('read("/folder/note.md")');
    });

    it('preserves leading / on source path if already absolute', () => {
        const result = generateWrapper({ ...opts, sourceFilePath: '/already/absolute.md' });
        expect(result).toContain('read("/already/absolute.md")');
    });

    it('injects vault-image scope for cmarker to resolve images from vault root', () => {
        const result = generateWrapper(opts);
        expect(result).toContain('scope: (image: _vault-image)');
        expect(result).toContain('_img-cache');
        expect(result).toContain('read(src, encoding: none)');
    });
});

describe('generateWrapper — input validation', () => {
    const validOpts = {
        typstPackage: '@local/pkg:1.0.0',
        typstFunction: 'my-func',
        rootPath: '/vault',
        sourceFilePath: 'note.md',
    };

    it('accepts valid @local package specifiers', () => {
        expect(() => generateWrapper(validOpts)).not.toThrow();
    });

    it('accepts valid @preview package specifiers', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstPackage: '@preview/cmarker:0.1.8',
        })).not.toThrow();
    });

    it('accepts hyphenated function names', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstFunction: 'simple-report',
        })).not.toThrow();
    });

    it('rejects package specifier with injected Typst code', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstPackage: 'foo": evil\n#panic("pwned")',
        })).toThrow(/Invalid Typst package specifier/);
    });

    it('rejects package specifier missing version', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstPackage: '@local/pkg',
        })).toThrow(/Invalid Typst package specifier/);
    });

    it('rejects package specifier missing namespace', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstPackage: 'pkg:1.0.0',
        })).toThrow(/Invalid Typst package specifier/);
    });

    it('rejects function name with quotes', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstFunction: 'func"inject',
        })).toThrow(/Invalid Typst function name/);
    });

    it('rejects function name with spaces', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstFunction: 'func name',
        })).toThrow(/Invalid Typst function name/);
    });

    it('rejects function name starting with digit', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstFunction: '1func',
        })).toThrow(/Invalid Typst function name/);
    });

    it('rejects empty function name', () => {
        expect(() => generateWrapper({
            ...validOpts,
            typstFunction: '',
        })).toThrow(/Invalid Typst function name/);
    });
});
