import { App, PluginSettingTab, Setting } from 'obsidian';
import type TypstRenderPlugin from '../main';

export interface TypstRenderSettings {
    typstPath: string;
    defaultPackage: string;
    defaultFunction: string;
    /**
     * Additional package search paths, colon-separated on Linux/macOS or
     * semicolon-separated on Windows (matches Node's path.delimiter convention).
     * These have the HIGHEST priority: extra paths > vault/typst-packages >
     * plugin-bundled typst-packages. All existing directories are merged into
     * a single staging directory so every package source is visible to Typst.
     *
     * Example: "/home/user/my-typst-packages"
     */
    extraPackagePaths: string;
}

export const DEFAULT_SETTINGS: TypstRenderSettings = {
    typstPath: 'typst',
    defaultPackage: '@local/obsidian-render-example:0.0.2',
    defaultFunction: 'simple-report',
    extraPackagePaths: '',
};

export class TypstRenderSettingTab extends PluginSettingTab {
    plugin: TypstRenderPlugin;

    constructor(app: App, plugin: TypstRenderPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;

        containerEl.empty();

        new Setting(containerEl)
            .setName('Typst Executable Path')
            .setDesc('Path to the typst executable (e.g. "typst" or "/usr/bin/typst")')
            .addText(text => text
                .setPlaceholder('typst')
                .setValue(this.plugin.settings.typstPath)
                .onChange(async (value) => {
                    this.plugin.settings.typstPath = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Default Package')
            .setDesc('Default typst package to use if not specified in frontmatter')
            .addText(text => text
                .setPlaceholder('@local/obsidian-render-example:0.0.2')
                .setValue(this.plugin.settings.defaultPackage)
                .onChange(async (value) => {
                    this.plugin.settings.defaultPackage = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Default Function')
            .setDesc('Default template function to use if not specified in frontmatter')
            .addText(text => text
                .setPlaceholder('simple-report')
                .setValue(this.plugin.settings.defaultFunction)
                .onChange(async (value) => {
                    this.plugin.settings.defaultFunction = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Extra Package Paths')
            .setDesc(
                'Additional directories to search for Typst packages, ' +
                'separated by ":" on Linux/macOS or ";" on Windows. ' +
                'Each directory must follow the typst package layout: ' +
                '{namespace}/{name}/{version}/typst.toml. ' +
                'These are searched after the vault\'s typst-packages/ folder.'
            )
            .addText(text => text
                .setPlaceholder('/home/user/my-typst-packages')
                .setValue(this.plugin.settings.extraPackagePaths)
                .onChange(async (value) => {
                    this.plugin.settings.extraPackagePaths = value;
                    await this.plugin.saveSettings();
                }));
    }
}
