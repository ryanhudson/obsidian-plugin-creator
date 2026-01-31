# SecretStorage API

Securely store API keys and tokens in Obsidian plugins.

## Why Use SecretStorage?

**Problems with storing secrets in `data.json`:**
- Stored in plaintext
- Duplicated across plugins needing same key
- Manual updates required when tokens change

**SecretStorage benefits:**
- Centralized storage
- Users save each secret once
- Plugins reference by name
- More secure than plaintext

## How It Works

1. User stores secrets in Obsidian's Settings → Secrets
2. Plugin settings reference the secret by name
3. Plugin retrieves actual value at runtime

## Implementation

### 1. Update Settings Interface

Store the secret's **name**, not the value:

```ts
export interface MyPluginSettings {
  apiKeyName: string;  // Name in SecretStorage, not the actual key
}
```

### 2. Add SecretComponent to Settings Tab

```ts
import { App, PluginSettingTab, SecretComponent, Setting } from 'obsidian';
import MyPlugin from './main';

export class MySettingTab extends PluginSettingTab {
  plugin: MyPlugin;

  constructor(app: App, plugin: MyPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName('API Key')
      .setDesc('Select or create a secret for your API key')
      .addComponent(el => new SecretComponent(this.app, el)
        .setValue(this.plugin.settings.apiKeyName)
        .onChange(value => {
          this.plugin.settings.apiKeyName = value;
          this.plugin.saveSettings();
        }));
  }
}
```

**Note**: `SecretComponent` uses `addComponent()` instead of a dedicated method because it needs the `App` instance.

### 3. Retrieve Secret Value

```ts
// Get the actual secret value when needed
async makeApiCall() {
  const secretName = this.settings.apiKeyName;

  // Get actual secret value from SecretStorage
  const apiKey = this.app.secretStorage.get(secretName);

  if (!apiKey) {
    new Notice('API key not configured. Please set it in settings.');
    return;
  }

  // Use the API key
  const response = await fetch('https://api.example.com', {
    headers: {
      'Authorization': `Bearer ${apiKey}`
    }
  });
}
```

## SecretComponent UI

The component provides:
- Dropdown to select existing secrets
- Option to create new secret
- Link to Obsidian's Secrets settings

Users see:
```
API Key
Select or create a secret for your API key
[▼ my-api-key                    ]
```

## Complete Example

```ts
// main.ts
import { Plugin } from 'obsidian';
import { MySettingTab, MyPluginSettings } from './settings';

const DEFAULT_SETTINGS: MyPluginSettings = {
  apiKeyName: ''
};

export default class MyPlugin extends Plugin {
  settings: MyPluginSettings;

  async onload() {
    await this.loadSettings();
    this.addSettingTab(new MySettingTab(this.app, this));

    this.addCommand({
      id: 'fetch-data',
      name: 'Fetch data from API',
      callback: () => this.fetchData()
    });
  }

  async fetchData() {
    const apiKey = this.app.secretStorage.get(this.settings.apiKeyName);

    if (!apiKey) {
      new Notice('Please configure your API key in settings');
      return;
    }

    try {
      const response = await fetch('https://api.example.com/data', {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      const data = await response.json();
      new Notice(`Fetched ${data.length} items`);
    } catch (e) {
      new Notice('API request failed');
    }
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
```

```ts
// settings.ts
import { App, PluginSettingTab, SecretComponent, Setting } from 'obsidian';
import MyPlugin from './main';

export interface MyPluginSettings {
  apiKeyName: string;
}

export class MySettingTab extends PluginSettingTab {
  plugin: MyPlugin;

  constructor(app: App, plugin: MyPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName('API Key')
      .setDesc('Select the secret containing your API key')
      .addComponent(el => new SecretComponent(this.app, el)
        .setValue(this.plugin.settings.apiKeyName)
        .onChange(async (value) => {
          this.plugin.settings.apiKeyName = value;
          await this.plugin.saveSettings();
        }));
  }
}
```

## Best Practices

1. **Never log secrets**: Don't `console.log()` the actual value
2. **Check for null**: `secretStorage.get()` returns `null` if not found
3. **Clear error messages**: Tell users when secret is missing
4. **Document requirements**: Explain what API key is needed in README
5. **Handle missing secrets gracefully**: Don't crash if unconfigured

## When to Use

Use SecretStorage for:
- API keys and tokens
- OAuth credentials
- Service passwords
- Any sensitive configuration

Don't use for:
- Regular settings (use `loadData`/`saveData`)
- Non-sensitive configuration
- User preferences
