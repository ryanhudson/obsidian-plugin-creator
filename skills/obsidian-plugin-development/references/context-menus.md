# Context Menus in Obsidian

Add custom items to context menus (right-click menus) throughout Obsidian.

## Creating a Custom Menu

```ts
import { Menu, Notice, Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    // Trigger menu on ribbon icon click
    this.addRibbonIcon('dice', 'Open menu', (event) => {
      const menu = new Menu();

      menu.addItem((item) =>
        item
          .setTitle('Copy')
          .setIcon('documents')
          .onClick(() => {
            new Notice('Copied');
          })
      );

      menu.addItem((item) =>
        item
          .setTitle('Paste')
          .setIcon('paste')
          .onClick(() => {
            new Notice('Pasted');
          })
      );

      menu.showAtMouseEvent(event);
    });
  }
}
```

## Menu Positioning

```ts
// At mouse position
menu.showAtMouseEvent(event);

// At specific coordinates (relative to window)
menu.showAtPosition({ x: 100, y: 200 });
```

## Adding to File Menu

Add items when users right-click files in the file explorer:

```ts
this.registerEvent(
  this.app.workspace.on('file-menu', (menu, file) => {
    menu.addItem((item) => {
      item
        .setTitle('My Action')
        .setIcon('star')
        .onClick(async () => {
          new Notice(`Selected: ${file.path}`);
        });
    });
  })
);
```

## Adding to Editor Menu

Add items when users right-click in the editor:

```ts
this.registerEvent(
  this.app.workspace.on('editor-menu', (menu, editor, view) => {
    menu.addItem((item) => {
      item
        .setTitle('Insert timestamp')
        .setIcon('clock')
        .onClick(async () => {
          const timestamp = new Date().toISOString();
          editor.replaceSelection(timestamp);
        });
    });

    // Access the file
    if (view.file) {
      menu.addItem((item) => {
        item
          .setTitle(`File: ${view.file.basename}`)
          .setDisabled(true);  // Info only, not clickable
      });
    }
  })
);
```

## Menu Item Options

```ts
menu.addItem((item) => {
  item
    .setTitle('Action Name')           // Display text
    .setIcon('icon-name')              // Lucide icon
    .setDisabled(false)                // Enable/disable
    .setChecked(true)                  // Show checkmark
    .setSection('my-section')          // Group items
    .onClick(() => {
      // Handle click
    });
});
```

## Menu Sections

Group related items with sections:

```ts
menu.addItem((item) =>
  item.setTitle('Action 1').setSection('group-a')
);

menu.addItem((item) =>
  item.setTitle('Action 2').setSection('group-a')
);

menu.addSeparator();

menu.addItem((item) =>
  item.setTitle('Action 3').setSection('group-b')
);
```

## Submenus

Create nested menus:

```ts
menu.addItem((item) => {
  item.setTitle('More options');

  const submenu = item.setSubmenu();
  submenu.addItem((subItem) =>
    subItem.setTitle('Sub-option 1').onClick(() => {})
  );
  submenu.addItem((subItem) =>
    subItem.setTitle('Sub-option 2').onClick(() => {})
  );
});
```

## Available Icons

Obsidian uses [Lucide](https://lucide.dev/) icons. Common ones:

- `star`, `heart`, `bookmark`
- `copy`, `paste`, `trash`
- `file`, `folder`, `documents`
- `settings`, `info`, `help`
- `link`, `external-link`
- `clock`, `calendar`
- `search`, `filter`
- `plus`, `minus`, `x`

## Context-Aware Menus

Check conditions before adding items:

```ts
this.registerEvent(
  this.app.workspace.on('file-menu', (menu, file) => {
    // Only for markdown files
    if (file instanceof TFile && file.extension === 'md') {
      menu.addItem((item) => {
        item.setTitle('Markdown action');
      });
    }

    // Only for folders
    if (file instanceof TFolder) {
      menu.addItem((item) => {
        item.setTitle('Folder action');
      });
    }
  })
);
```

## Best Practices

1. **Use icons**: Makes items easier to identify
2. **Clear titles**: Action-oriented, concise
3. **Conditional items**: Only show relevant options
4. **Group related items**: Use sections and separators
5. **Keyboard shortcuts**: Show in title if command has hotkey
6. **Don't overload**: Avoid adding too many items
