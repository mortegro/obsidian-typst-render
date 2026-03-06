import { App, PluginSettingTab, Setting } from 'obsidian';
import type TypstRenderPlugin from '../main';

export interface TypstRenderSettings {
    typstPath: string;
    defaultPackage: string;
    defaultFunction: string;
}

export const DEFAULT_SETTINGS: TypstRenderSettings = {
    typstPath: 'typst',
    defaultPackage: '@local/obsidian-render-example:0.0.1',
    defaultFunction: 'gutachten'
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
                .setPlaceholder('@local/obsidian-render-example:0.0.1')
                .setValue(this.plugin.settings.defaultPackage)
                .onChange(async (value) => {
                    this.plugin.settings.defaultPackage = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Default Function')
            .setDesc('Default template function to use if not specified in frontmatter')
            .addText(text => text
                .setPlaceholder('gutachten')
                .setValue(this.plugin.settings.defaultFunction)
                .onChange(async (value) => {
                    this.plugin.settings.defaultFunction = value;
                    await this.plugin.saveSettings();
                }));
    }
}
