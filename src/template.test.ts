import { describe, it, expect } from 'vitest';
import { generateWrapper } from './template';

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
        expect(result).toContain('#import "@preview/cmarker:0.1.8": render');
    });

    it('decodes frontmatter from sys.inputs', () => {
        const result = generateWrapper(opts);
        expect(result).toContain('#let frontmatter = json.decode(sys.inputs.frontmatter)');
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
});
