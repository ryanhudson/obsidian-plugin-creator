# Obsidian UI Components Reference

This reference covers the core UI components for Obsidian plugins.

## Commands

Commands are actions invoked from the Command Palette or by hotkey.

### Basic Command

```ts
this.addCommand({
  id: 'print-greeting-to-console',
  name: 'Print greeting to console',
  callback: () => {
    console.log('Hey, you!');
  },
});
```

### Conditional Command (checkCallback)

Runs twice: first to check if command can run, second to execute.

```ts
this.addCommand({
  id: 'example-command',
  name: 'Example command',
  checkCallback: (checking: boolean) => {
    const value = getRequiredValue();
    if (value) {
      if (!checking) {
        doCommand(value);
      }
      return true;
    }
    return false;
  },
});
```

### Editor Command

Access to the active editor. Only appears when editor is active.

```ts
this.addCommand({
  id: 'example-command',
  name: 'Example command',
  editorCallback: (editor: Editor, view: MarkdownView) => {
    const sel = editor.getSelection();
    console.log(`You have selected: ${sel}`);
  },
});
```

### Editor Check Callback

Conditional editor command:

```ts
this.addCommand({
  id: 'example-command',
  name: 'Example command',
  editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
    const value = getRequiredValue();
    if (value) {
      if (!checking) {
        doCommand(value);
      }
      return true;
    }
    return false;
  },
});
```

### Hotkeys

Default hotkey (use sparingly to avoid conflicts):

```ts
this.addCommand({
  id: 'example-command',
  name: 'Example command',
  hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'a' }],
  callback: () => {
    console.log('Hey, you!');
  },
});
```

`Mod` becomes Ctrl on Windows/Linux, Cmd on macOS.

## Ribbon Actions

Add actions to the left sidebar ribbon:

```ts
this.addRibbonIcon('dice', 'Print to console', () => {
  console.log('Hello, you!');
});
```

First argument is the icon name. Users can hide ribbon items, so always provide alternative access (e.g., command).

## Views

Custom views display content. Extend `ItemView`:

```ts
import { ItemView, WorkspaceLeaf } from 'obsidian';

export const VIEW_TYPE_EXAMPLE = 'example-view';

export class ExampleView extends ItemView {
  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType() {
    return VIEW_TYPE_EXAMPLE;
  }

  getDisplayText() {
    return 'Example view';
  }

  async onOpen() {
    const container = this.contentEl;
    container.empty();
    container.createEl('h4', { text: 'Example view' });
  }

  async onClose() {
    // Cleanup
  }
}
```

### Registering and Activating Views

```ts
export default class ExamplePlugin extends Plugin {
  async onload() {
    this.registerView(
      VIEW_TYPE_EXAMPLE,
      (leaf) => new ExampleView(leaf)
    );

    this.addRibbonIcon('dice', 'Activate view', () => {
      this.activateView();
    });
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null = null;
    const leaves = workspace.getLeavesOfType(VIEW_TYPE_EXAMPLE);

    if (leaves.length > 0) {
      leaf = leaves[0];
    } else {
      leaf = workspace.getRightLeaf(false);
      await leaf.setViewState({ type: VIEW_TYPE_EXAMPLE, active: true });
    }
    workspace.revealLeaf(leaf);
  }
}
```

**Important**: Never store view references. Use `getLeavesOfType()` to access views.

## Modals

Display information or accept input. Extend `Modal`:

### Basic Modal

```ts
import { App, Modal } from 'obsidian';

export class ExampleModal extends Modal {
  constructor(app: App) {
    super(app);
    this.setContent('Look at me, I\'m a modal!');
  }
}

// Open modal
new ExampleModal(this.app).open();
```

### Modal with Input

```ts
import { App, Modal, Setting } from 'obsidian';

export class ExampleModal extends Modal {
  constructor(app: App, onSubmit: (result: string) => void) {
    super(app);
    this.setTitle('What\'s your name?');

    let name = '';
    new Setting(this.contentEl)
      .setName('Name')
      .addText((text) =>
        text.onChange((value) => {
          name = value;
        }));

    new Setting(this.contentEl)
      .addButton((btn) =>
        btn
          .setButtonText('Submit')
          .setCta()
          .onClick(() => {
            this.close();
            onSubmit(name);
          }));
  }
}

// Usage
new ExampleModal(this.app, (result) => {
  new Notice(`Hello, ${result}!`);
}).open();
```

### SuggestModal (List Selection)

```ts
import { App, Notice, SuggestModal } from 'obsidian';

interface Book {
  title: string;
  author: string;
}

export class BookSuggestModal extends SuggestModal<Book> {
  getSuggestions(query: string): Book[] {
    return ALL_BOOKS.filter((book) =>
      book.title.toLowerCase().includes(query.toLowerCase())
    );
  }

  renderSuggestion(book: Book, el: HTMLElement) {
    el.createEl('div', { text: book.title });
    el.createEl('small', { text: book.author });
  }

  onChooseSuggestion(book: Book, evt: MouseEvent | KeyboardEvent) {
    new Notice(`Selected ${book.title}`);
  }
}
```

### FuzzySuggestModal (Fuzzy Search)

```ts
import { FuzzySuggestModal, Notice } from 'obsidian';

export class BookFuzzyModal extends FuzzySuggestModal<Book> {
  getItems(): Book[] {
    return ALL_BOOKS;
  }

  getItemText(book: Book): string {
    return book.title;
  }

  onChooseItem(book: Book, evt: MouseEvent | KeyboardEvent) {
    new Notice(`Selected ${book.title}`);
  }
}
```

## Settings

Persist user configuration with a settings tab.

### Settings Interface and Defaults

```ts
interface MyPluginSettings {
  sampleValue: string;
  enabled: boolean;
}

const DEFAULT_SETTINGS: Partial<MyPluginSettings> = {
  sampleValue: 'Lorem ipsum',
  enabled: true,
};
```

### Loading and Saving Settings

```ts
export default class MyPlugin extends Plugin {
  settings: MyPluginSettings;

  async onload() {
    await this.loadSettings();
    this.addSettingTab(new MySettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
```

### Settings Tab

```ts
import { App, PluginSettingTab, Setting } from 'obsidian';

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
      .setName('Default value')
      .addText((text) =>
        text
          .setPlaceholder('Lorem ipsum')
          .setValue(this.plugin.settings.sampleValue)
          .onChange(async (value) => {
            this.plugin.settings.sampleValue = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
```

### Setting Types

```ts
// Heading
new Setting(containerEl).setName('Section').setHeading();

// Text
new Setting(containerEl)
  .setName('Text input')
  .addText((text) => text.setValue(value).onChange(async (v) => { ... }));

// Textarea
new Setting(containerEl)
  .setName('Textarea')
  .addTextArea((text) => { ... });

// Toggle
new Setting(containerEl)
  .setName('Toggle')
  .addToggle((toggle) => toggle.setValue(value).onChange(async (v) => { ... }));

// Dropdown
new Setting(containerEl)
  .setName('Dropdown')
  .addDropdown((dropdown) =>
    dropdown
      .addOption('1', 'Option 1')
      .addOption('2', 'Option 2')
      .setValue(value)
      .onChange(async (v) => { ... })
  );

// Button
new Setting(containerEl)
  .setName('Button')
  .addButton((button) =>
    button.setButtonText('Click me!').onClick(() => { ... })
  );

// Slider
new Setting(containerEl)
  .setName('Slider')
  .addSlider((slider) => slider.setDynamicTooltip());

// Color Picker
new Setting(containerEl)
  .setName('Color')
  .addColorPicker((color) => color.setValue('#FFFFFF'));
```

## Events

Subscribe to application events safely:

```ts
this.registerEvent(this.app.vault.on('create', () => {
  console.log('A new file has been created');
}));
```

### Timing Events

```ts
this.registerInterval(
  window.setInterval(() => this.updateStatusBar(), 1000)
);
```

### DOM Events

```ts
this.registerDomEvent(document, 'click', (evt: MouseEvent) => {
  console.log('Click detected');
});
```

All registered events are automatically cleaned up on plugin unload.

## Status Bar

Add items to the bottom status bar (desktop only):

```ts
const statusBarItem = this.addStatusBarItem();
statusBarItem.setText('Status text');
```
