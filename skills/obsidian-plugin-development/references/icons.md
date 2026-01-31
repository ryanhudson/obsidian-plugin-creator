# Icons in Obsidian Plugins

Use built-in Lucide icons or add custom SVG icons to your plugin.

## Browse Available Icons

Obsidian uses the [Lucide](https://lucide.dev/) icon library. Browse available icons at [lucide.dev](https://lucide.dev/).

**Note**: Only icons up to Lucide v0.446.0 are supported.

## Using Icons

### setIcon() Utility

Add an icon to any HTML element:

```ts
import { Plugin, setIcon } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    // Status bar with icon
    const statusItem = this.addStatusBarItem();
    setIcon(statusItem, 'info');

    // Icon in custom element
    const container = document.createElement('div');
    setIcon(container, 'folder-open');
  }
}
```

### Common Icon Locations

```ts
// Ribbon icon
this.addRibbonIcon('dice', 'Roll dice', () => {
  console.log('Rolled!');
});

// Command icon (shown in command palette)
this.addCommand({
  id: 'my-command',
  name: 'My Command',
  icon: 'star',  // Optional icon
  callback: () => { }
});

// View icon
class MyView extends ItemView {
  getIcon(): string {
    return 'layout-dashboard';
  }
}

// View action buttons
class MyView extends ItemView {
  async onOpen() {
    this.addAction('refresh-cw', 'Refresh', () => {
      this.refresh();
    });
  }
}
```

### Icon in Custom UI

```ts
import { setIcon } from 'obsidian';

// Create button with icon
const button = containerEl.createEl('button', { cls: 'my-icon-button' });
setIcon(button, 'plus');
button.createSpan({ text: 'Add Item' });

// Create icon-only element
const iconEl = containerEl.createSpan({ cls: 'my-icon' });
setIcon(iconEl, 'settings');
```

## Icon Sizing

Use CSS variables to control icon size:

```css
/* Available size variables */
--icon-xs: 14px;
--icon-s: 16px;
--icon-m: 18px;
--icon-l: 24px;
--icon-xl: 32px;

/* Apply to container */
.my-icon-container {
  --icon-size: var(--icon-m);
}

/* Or set directly */
.my-small-icon {
  --icon-size: var(--icon-s);
}

.my-large-icon {
  --icon-size: var(--icon-xl);
}
```

### Sizing Example

```ts
const container = containerEl.createDiv({ cls: 'icon-row' });

// Small icon
const smallIcon = container.createSpan({ cls: 'small-icon' });
setIcon(smallIcon, 'file');

// Large icon
const largeIcon = container.createSpan({ cls: 'large-icon' });
setIcon(largeIcon, 'file');
```

```css
.small-icon {
  --icon-size: var(--icon-s);
}

.large-icon {
  --icon-size: var(--icon-xl);
}
```

## Custom Icons

Add your own SVG icons with `addIcon()`:

```ts
import { addIcon, Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    // Register custom icon
    addIcon('my-custom-icon', `
      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="8"/>
      <line x1="50" y1="20" x2="50" y2="50" stroke="currentColor" stroke-width="8"/>
      <line x1="50" y1="50" x2="70" y2="60" stroke="currentColor" stroke-width="8"/>
    `);

    // Use like any built-in icon
    this.addRibbonIcon('my-custom-icon', 'My Feature', () => {
      console.log('Custom icon clicked!');
    });
  }
}
```

### addIcon() Parameters

1. **name**: Unique identifier for your icon (use plugin prefix to avoid conflicts)
2. **svgContent**: SVG content **without** the surrounding `<svg>` tag

### Custom Icon Requirements

Icons must fit within a `0 0 100 100` viewBox:

```ts
// GOOD - fits in 100x100 viewBox
addIcon('my-icon', `<circle cx="50" cy="50" r="40" fill="currentColor"/>`);

// BAD - coordinates outside viewBox
addIcon('my-icon', `<circle cx="200" cy="200" r="40" fill="currentColor"/>`);
```

### Design Guidelines

Follow Lucide's guidelines for visual consistency:

| Guideline | Value |
|-----------|-------|
| Canvas size | 24 × 24 pixels |
| Minimum padding | 1 pixel |
| Stroke width | 2 pixels |
| Stroke joins | Round |
| Stroke caps | Round |
| Border radius | 2 pixels |
| Element spacing | 2 pixels |

**Converting to 100×100 viewBox**: Scale your 24×24 design by ~4.17×

```ts
// Original 24x24 design: circle at (12, 12) with radius 8
// Scaled for 100x100: multiply coordinates by 4.17
addIcon('my-circle', `<circle cx="50" cy="50" r="33" fill="currentColor"/>`);
```

### Use currentColor

Always use `currentColor` for fills and strokes so icons adapt to themes:

```ts
// GOOD - adapts to theme
addIcon('my-icon', `<path d="..." fill="currentColor"/>`);
addIcon('my-icon', `<path d="..." stroke="currentColor" fill="none"/>`);

// BAD - hardcoded color
addIcon('my-icon', `<path d="..." fill="#000000"/>`);
```

## Common Icon Names

Frequently used icons in Obsidian plugins:

| Category | Icons |
|----------|-------|
| Files | `file`, `file-text`, `folder`, `folder-open` |
| Actions | `plus`, `minus`, `x`, `check`, `edit`, `trash-2` |
| Navigation | `arrow-left`, `arrow-right`, `chevron-down`, `chevron-up` |
| UI | `settings`, `search`, `menu`, `more-horizontal` |
| Status | `info`, `alert-circle`, `check-circle`, `x-circle` |
| Content | `link`, `image`, `code`, `list`, `table` |
| Features | `star`, `bookmark`, `tag`, `calendar`, `clock` |

## RTL Considerations

Icons are automatically mirrored in RTL interfaces. To prevent mirroring:

```css
/* Prevent specific icon from mirroring */
.mod-rtl svg.svg-icon.my-symmetric-icon {
  transform: unset;
}
```

## Complete Example

```ts
import { Plugin, setIcon, addIcon, ItemView, WorkspaceLeaf } from 'obsidian';

// Register custom icon
addIcon('my-plugin-logo', `
  <rect x="10" y="10" width="80" height="80" rx="10" fill="none" stroke="currentColor" stroke-width="6"/>
  <circle cx="35" cy="50" r="12" fill="currentColor"/>
  <circle cx="65" cy="50" r="12" fill="currentColor"/>
`);

export default class IconExamplePlugin extends Plugin {
  async onload() {
    // Ribbon with custom icon
    this.addRibbonIcon('my-plugin-logo', 'Open My Plugin', () => {
      this.activateView();
    });

    // Command with built-in icon
    this.addCommand({
      id: 'do-something',
      name: 'Do Something',
      icon: 'zap',
      callback: () => { }
    });

    // Status bar with icon
    const status = this.addStatusBarItem();
    status.addClass('my-plugin-status');
    setIcon(status, 'activity');
    status.createSpan({ text: ' Ready' });

    this.registerView(VIEW_TYPE, (leaf) => new MyView(leaf));
  }
}

const VIEW_TYPE = 'my-icon-view';

class MyView extends ItemView {
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'Icon Demo'; }
  getIcon() { return 'my-plugin-logo'; }  // Custom icon in tab

  async onOpen() {
    const { contentEl } = this;

    // Icon buttons
    const toolbar = contentEl.createDiv({ cls: 'my-toolbar' });

    const addBtn = toolbar.createEl('button', { cls: 'my-icon-btn' });
    setIcon(addBtn, 'plus');
    addBtn.setAttribute('aria-label', 'Add item');

    const deleteBtn = toolbar.createEl('button', { cls: 'my-icon-btn' });
    setIcon(deleteBtn, 'trash-2');
    deleteBtn.setAttribute('aria-label', 'Delete item');

    // View actions (header buttons)
    this.addAction('refresh-cw', 'Refresh', () => this.refresh());
    this.addAction('settings', 'Settings', () => this.openSettings());
  }

  refresh() { }
  openSettings() { }
}
```

```css
/* styles.css */
.my-toolbar {
  display: flex;
  gap: var(--size-4-2);
  padding: var(--size-4-2);
}

.my-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-4-1);
  background: var(--interactive-normal);
  border: none;
  border-radius: var(--radius-s);
  cursor: pointer;
  --icon-size: var(--icon-m);
}

.my-icon-btn:hover {
  background: var(--interactive-hover);
}

.my-plugin-status {
  display: flex;
  align-items: center;
  gap: var(--size-4-1);
  --icon-size: var(--icon-s);
}
```

## Best Practices

1. **Use semantic icons**: Choose icons that clearly represent the action
2. **Add aria-labels**: For accessibility, especially icon-only buttons
3. **Use currentColor**: Ensures theme compatibility
4. **Prefix custom icons**: Avoid name conflicts with `my-plugin-iconname`
5. **Test in both themes**: Verify visibility in light and dark modes
6. **Consider RTL**: Test icon appearance in RTL interfaces
7. **Keep it simple**: Complex icons don't scale well at small sizes
