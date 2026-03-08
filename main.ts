import { FileSystemAdapter, MarkdownView, Plugin } from 'obsidian';
import * as path from 'path';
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
                        const pluginDir = this.resolvePluginDir();
                        renderToPdf(this, markdownView, pluginDir);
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

    /**
     * Returns the absolute path of the plugin directory on disk.
     *
     * `this.manifest.dir` is a vault-relative path such as
     * `.obsidian/plugins/obsidian-typst-render`. We combine it with the vault
     * base path to get an absolute OS path so the compiler can find the
     * plugin-bundled `typst-packages/` directory.
     */
    private resolvePluginDir(): string {
        const adapter = this.app.vault.adapter;
        if (adapter instanceof FileSystemAdapter) {
            return path.join(adapter.getBasePath(), this.manifest.dir);
        }
        // Fallback: return the vault-relative dir (should not happen on desktop)
        return this.manifest.dir;
    }
}
