/**
 * Sample Obsidian Plugin - Main Entry Point
 *
 * This demonstrates a well-organized plugin structure with:
 * - Settings management
 * - Commands (simple, conditional, editor)
 * - Ribbon icon
 * - Status bar (desktop only)
 * - Modal
 * - Event registration
 */

import { App, Editor, MarkdownView, Modal, Notice, Plugin, Setting } from 'obsidian';
import { DEFAULT_SETTINGS, MyPluginSettings, MySettingTab } from './settings';

export default class MyPlugin extends Plugin {
	settings: MyPluginSettings;

	async onload() {
		// Load settings first
		await this.loadSettings();

		// Add ribbon icon
		this.addRibbonIcon('dice', 'Sample Plugin', (evt: MouseEvent) => {
			new Notice('Hello from Sample Plugin!');
		});

		// Add status bar item (desktop only)
		const statusBarItem = this.addStatusBarItem();
		statusBarItem.setText('Sample Plugin Active');

		// Simple command
		this.addCommand({
			id: 'open-sample-modal',
			name: 'Open sample modal',
			callback: () => {
				new SampleModal(this.app).open();
			}
		});

		// Editor command - only available when editor is active
		this.addCommand({
			id: 'insert-sample-text',
			name: 'Insert sample text',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				const selection = editor.getSelection();
				editor.replaceSelection(`**${selection || 'Sample'}**`);
			}
		});

		// Conditional command - only available when conditions are met
		this.addCommand({
			id: 'conditional-action',
			name: 'Conditional action',
			checkCallback: (checking: boolean) => {
				const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (markdownView) {
					if (!checking) {
						new Notice('Markdown view is active!');
					}
					return true;
				}
				return false;
			}
		});

		// Add settings tab
		this.addSettingTab(new MySettingTab(this.app, this));

		// Register vault event
		this.registerEvent(
			this.app.vault.on('create', (file) => {
				console.log('New file created:', file.path);
			})
		);

		// Register DOM event
		this.registerDomEvent(document, 'click', (evt: MouseEvent) => {
			// Handle global clicks if needed
		});

		// Register interval (e.g., for periodic updates)
		this.registerInterval(
			window.setInterval(() => {
				// Periodic task
			}, 5 * 60 * 1000) // Every 5 minutes
		);

		console.log('Sample Plugin loaded');
	}

	onunload() {
		console.log('Sample Plugin unloaded');
		// Cleanup handled automatically by register* methods
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

/**
 * Sample Modal
 */
class SampleModal extends Modal {
	constructor(app: App) {
		super(app);
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.setText('This is a sample modal!');
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
