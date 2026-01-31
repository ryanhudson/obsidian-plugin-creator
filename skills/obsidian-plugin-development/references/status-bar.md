# Status Bar Guide

Add information and controls to Obsidian's bottom status bar.

## Important: Desktop Only

> **Status bar items are NOT supported on Obsidian mobile apps (iOS/Android).** Always provide alternative access to functionality (commands, ribbon icons, etc.).

## Basic Usage

```ts
import { Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    const statusBarItem = this.addStatusBarItem();
    statusBarItem.setText('Hello from status bar');
  }
}
```

## Creating Elements

Use `createEl()` for structured content:

```ts
async onload() {
  const item = this.addStatusBarItem();
  item.createEl('span', { text: 'Status: ' });
  item.createEl('span', { text: 'Ready', cls: 'my-status-value' });
}
```

## Status Bar with Icon

```ts
import { Plugin, setIcon } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    const item = this.addStatusBarItem();
    item.addClass('my-plugin-status');

    // Add icon
    setIcon(item, 'activity');

    // Add text after icon
    item.createSpan({ text: ' Connected' });
  }
}
```

```css
/* styles.css */
.my-plugin-status {
  display: flex;
  align-items: center;
  gap: var(--size-4-1);
  --icon-size: var(--icon-s);
}
```

## Multiple Status Bar Items

Each `addStatusBarItem()` call creates a separate item with automatic spacing:

```ts
async onload() {
  // First item (left)
  const wordCount = this.addStatusBarItem();
  wordCount.setText('Words: 0');

  // Second item (appears to the right)
  const charCount = this.addStatusBarItem();
  charCount.setText('Chars: 0');
}
```

**Result**: `Words: 0 | Chars: 0` (Obsidian adds gaps between items)

## Grouping Elements

Group related elements in a single status bar item for custom spacing:

```ts
async onload() {
  const fruits = this.addStatusBarItem();
  fruits.createEl('span', { text: '🍎' });
  fruits.createEl('span', { text: '🍌' });  // No gap between these

  const veggies = this.addStatusBarItem();
  veggies.createEl('span', { text: '🥦' });
  veggies.createEl('span', { text: '🥬' });  // No gap between these
}
```

## Dynamic Updates

Store reference and update content:

```ts
import { Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  statusBarItem: HTMLElement;

  async onload() {
    this.statusBarItem = this.addStatusBarItem();
    this.updateStatus('Initializing...');

    // Update on events
    this.registerEvent(
      this.app.workspace.on('file-open', () => {
        this.updateWordCount();
      })
    );
  }

  updateStatus(text: string) {
    this.statusBarItem.setText(text);
  }

  updateWordCount() {
    const file = this.app.workspace.getActiveFile();
    if (file) {
      this.app.vault.cachedRead(file).then(content => {
        const words = content.split(/\s+/).filter(w => w).length;
        this.updateStatus(`Words: ${words}`);
      });
    } else {
      this.updateStatus('No file');
    }
  }
}
```

## Clickable Status Bar Item

```ts
async onload() {
  const item = this.addStatusBarItem();
  item.addClass('mod-clickable');  // Obsidian's clickable style
  item.setText('Click me');

  this.registerDomEvent(item, 'click', () => {
    new Notice('Status bar clicked!');
  });
}
```

```css
/* Optional: custom hover style */
.status-bar-item.mod-clickable:hover {
  color: var(--text-accent);
}
```

## Status Bar with Menu

```ts
import { Plugin, Menu } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    const item = this.addStatusBarItem();
    item.addClass('mod-clickable');
    item.setText('Options ▾');

    this.registerDomEvent(item, 'click', (event) => {
      const menu = new Menu();

      menu.addItem((menuItem) =>
        menuItem
          .setTitle('Option 1')
          .setIcon('check')
          .onClick(() => { console.log('Option 1'); })
      );

      menu.addItem((menuItem) =>
        menuItem
          .setTitle('Option 2')
          .onClick(() => { console.log('Option 2'); })
      );

      menu.showAtMouseEvent(event);
    });
  }
}
```

## Real-Time Updates with Intervals

```ts
async onload() {
  const item = this.addStatusBarItem();

  // Update every second
  this.registerInterval(
    window.setInterval(() => {
      const now = new Date();
      item.setText(now.toLocaleTimeString());
    }, 1000)
  );
}
```

## Conditional Visibility

Show/hide based on context:

```ts
async onload() {
  const item = this.addStatusBarItem();
  item.setText('Editor active');
  item.hide();  // Start hidden

  this.registerEvent(
    this.app.workspace.on('active-leaf-change', (leaf) => {
      if (leaf?.view instanceof MarkdownView) {
        item.show();
      } else {
        item.hide();
      }
    })
  );
}
```

## Complete Example: Word Counter

```ts
import { Plugin, MarkdownView, debounce, setIcon } from 'obsidian';

export default class WordCounterPlugin extends Plugin {
  private statusBarItem: HTMLElement;
  private wordCountEl: HTMLSpanElement;
  private charCountEl: HTMLSpanElement;

  async onload() {
    // Create status bar item
    this.statusBarItem = this.addStatusBarItem();
    this.statusBarItem.addClass('word-counter-status');

    // Icon
    setIcon(this.statusBarItem, 'file-text');

    // Word count
    this.wordCountEl = this.statusBarItem.createSpan({ cls: 'word-count' });

    // Separator
    this.statusBarItem.createSpan({ text: ' | ', cls: 'separator' });

    // Character count
    this.charCountEl = this.statusBarItem.createSpan({ cls: 'char-count' });

    // Initial update
    this.updateCounts();

    // Update on file change
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => {
        this.updateCounts();
      })
    );

    // Update on editor change (debounced)
    this.registerEvent(
      this.app.workspace.on('editor-change', debounce(() => {
        this.updateCounts();
      }, 300, true))
    );
  }

  private updateCounts() {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);

    if (view) {
      const content = view.editor.getValue();
      const words = content.split(/\s+/).filter(w => w.length > 0).length;
      const chars = content.length;

      this.wordCountEl.setText(`${words} words`);
      this.charCountEl.setText(`${chars} chars`);
      this.statusBarItem.show();
    } else {
      this.statusBarItem.hide();
    }
  }
}
```

```css
/* styles.css */
.word-counter-status {
  display: flex;
  align-items: center;
  gap: var(--size-4-1);
  --icon-size: var(--icon-s);
}

.word-counter-status .separator {
  color: var(--text-faint);
}

.word-counter-status .word-count,
.word-counter-status .char-count {
  color: var(--text-muted);
}
```

## Styling Reference

```css
/* Status bar item classes */
.status-bar-item {
  /* Base status bar item */
}

.status-bar-item.mod-clickable {
  cursor: pointer;
}

.status-bar-item.mod-clickable:hover {
  /* Hover state for clickable items */
}

/* Common patterns */
.my-status {
  display: flex;
  align-items: center;
  gap: var(--size-4-1);
  --icon-size: var(--icon-s);
  color: var(--text-muted);
}

.my-status.is-active {
  color: var(--text-accent);
}

.my-status.is-error {
  color: var(--text-error);
}
```

## Best Practices

1. **Provide alternatives**: Status bar is desktop-only; add commands/ribbon for mobile
2. **Keep it concise**: Limited horizontal space; use abbreviations
3. **Use icons sparingly**: One icon per item maximum
4. **Consider RTL**: Use `unicode-bidi: plaintext` for dynamic text
5. **Debounce updates**: Don't update on every keystroke
6. **Hide when irrelevant**: Use `.hide()` when item doesn't apply
7. **Clean up automatically**: `addStatusBarItem()` is cleaned up on unload

## RTL Support

For text that could be RTL or LTR:

```css
.my-status-text {
  unicode-bidi: plaintext;
}
```

This ensures correct text direction and proper ellipsis placement for long text.
