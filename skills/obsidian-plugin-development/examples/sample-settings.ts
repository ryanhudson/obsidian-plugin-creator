/**
 * Sample Settings Implementation
 *
 * Demonstrates:
 * - Settings interface definition
 * - Default values
 * - Settings tab with various input types
 */

import { App, PluginSettingTab, Setting } from 'obsidian';
import type MyPlugin from './main';

/**
 * Settings interface - define all configurable options
 */
export interface MyPluginSettings {
	sampleText: string;
	enableFeature: boolean;
	selectedOption: string;
	numericValue: number;
}

/**
 * Default settings - provide sensible defaults
 * Using Partial<> allows omitting optional fields
 */
export const DEFAULT_SETTINGS: Partial<MyPluginSettings> = {
	sampleText: 'Hello, World!',
	enableFeature: true,
	selectedOption: 'option1',
	numericValue: 50,
};

/**
 * Settings Tab - UI for configuring the plugin
 */
export class MySettingTab extends PluginSettingTab {
	plugin: MyPlugin;

	constructor(app: App, plugin: MyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		// Text input
		new Setting(containerEl)
			.setName('Sample text')
			.setDesc('Enter some sample text')
			.addText((text) =>
				text
					.setPlaceholder('Enter text...')
					.setValue(this.plugin.settings.sampleText)
					.onChange(async (value) => {
						this.plugin.settings.sampleText = value;
						await this.plugin.saveSettings();
					})
			);

		// Toggle
		new Setting(containerEl)
			.setName('Enable feature')
			.setDesc('Turn this feature on or off')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableFeature)
					.onChange(async (value) => {
						this.plugin.settings.enableFeature = value;
						await this.plugin.saveSettings();
					})
			);

		// Dropdown
		new Setting(containerEl)
			.setName('Select option')
			.setDesc('Choose from available options')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('option1', 'Option 1')
					.addOption('option2', 'Option 2')
					.addOption('option3', 'Option 3')
					.setValue(this.plugin.settings.selectedOption)
					.onChange(async (value) => {
						this.plugin.settings.selectedOption = value;
						await this.plugin.saveSettings();
					})
			);

		// Slider
		new Setting(containerEl)
			.setName('Numeric value')
			.setDesc('Adjust the value (0-100)')
			.addSlider((slider) =>
				slider
					.setLimits(0, 100, 1)
					.setValue(this.plugin.settings.numericValue)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.numericValue = value;
						await this.plugin.saveSettings();
					})
			);

		// Section heading
		new Setting(containerEl)
			.setName('Advanced')
			.setHeading();

		// Button
		new Setting(containerEl)
			.setName('Reset to defaults')
			.setDesc('Reset all settings to their default values')
			.addButton((button) =>
				button
					.setButtonText('Reset')
					.onClick(async () => {
						this.plugin.settings = Object.assign({}, DEFAULT_SETTINGS) as MyPluginSettings;
						await this.plugin.saveSettings();
						this.display(); // Refresh the settings tab
					})
			);
	}
}
