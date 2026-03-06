import { MarkdownView, Plugin } from 'obsidian';
import { TypstRenderSettings, DEFAULT_SETTINGS, TypstRenderSettingTab } from './src/settings';
import { renderToPdf } from './src/commands/render-pdf';

export default class TypstRenderPlugin extends Plugin {
    settings: TypstRenderSettings;

    async onload() {
        await this.loadSettings();

        // Add command to render current file
        this.addCommand({
            id: 'typst-render-to-pdf',
            name: 'Render to PDF',
            checkCallback: (checking: boolean) => {
                const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
                if (markdownView) {
                    if (!checking) {
                        renderToPdf(this, markdownView);
                    }
                    return true;
                }
                return false;
            }
        });

        // Add settings tab
        this.addSettingTab(new TypstRenderSettingTab(this.app, this));
    }

    onunload() {

    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }
}
