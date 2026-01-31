# Multi-Window Support (Pop-Out Windows)

Since Obsidian v0.15.0, users can open notes in pop-out windows. This affects how plugins handle DOM operations.

## The Problem

Each pop-out window has its own:
- `Window` object
- `Document` object
- Global constructors (`HTMLElement`, `MouseEvent`, etc.)

**Common issues:**

```ts
// BROKEN in pop-out windows
document.body.appendChild(myElement);  // Always appends to main window

// BROKEN - instanceof fails across windows
if (myElement instanceof HTMLElement) {
  // FALSE if element is in pop-out window!
}

element.on('click', (event) => {
  if (event instanceof MouseEvent) {
    // FALSE if click happened in pop-out window!
  }
});
```

## Solutions

### Use Element's Document/Window

```ts
// BAD
document.body.appendChild(myElement);

// GOOD - Use element's own document
someElement.doc.body.appendChild(myElement);

// Or use the element's window
someElement.win.setTimeout(() => {}, 100);
```

### Use `instanceOf()` Method

```ts
// BAD
if (myElement instanceof HTMLElement) { }
if (event instanceof MouseEvent) { }

// GOOD
if (myElement.instanceOf(HTMLElement)) { }
if (event.instanceOf(MouseEvent)) { }
```

### Global Variables

```ts
// activeWindow - Currently focused window
// activeDocument - Document of focused window

// Use for operations in the active context
activeDocument.createElement('div');

// But prefer element-relative access when you have an element
element.doc.createElement('div');
```

## Window Migration

Elements can move between windows (e.g., drag tab to pop-out). Handle this:

```ts
class MyRenderer {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;

  constructor(element: HTMLElement) {
    this.element = element;
    this.initCanvas();

    // Re-initialize when element moves to different window
    this.element.onWindowMigrated(() => {
      this.initCanvas();
    });
  }

  initCanvas() {
    // Canvas context is window-specific
    this.canvas = this.element.doc.createElement('canvas');
    this.ctx = this.canvas.getContext('2d')!;
    this.element.appendChild(this.canvas);
  }
}
```

## Complete Example

```ts
import { Plugin, Notice } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    this.registerDomEvent(document, 'click', (event) => {
      // Use instanceOf for cross-window safety
      if (!event.instanceOf(MouseEvent)) {
        return;
      }

      const target = event.target;
      if (!target || !target.instanceOf(HTMLElement)) {
        return;
      }

      // Use element's document, not global
      const newEl = target.doc.createElement('div');
      newEl.setText('Clicked!');

      // Append to same document as target
      target.doc.body.appendChild(newEl);
    });
  }
}
```

## Common Patterns

### Creating Elements

```ts
// In a view or component
createElements() {
  // Use contentEl's document
  const div = this.contentEl.doc.createElement('div');
  const span = this.contentEl.createEl('span');  // Obsidian helper uses correct doc
}
```

### Event Handlers

```ts
this.registerDomEvent(element, 'click', (event) => {
  // Always use instanceOf
  if (event.instanceOf(MouseEvent)) {
    const target = event.target;
    if (target?.instanceOf(HTMLElement)) {
      // Safe to use target
    }
  }
});
```

### Timers

```ts
// For element-related timers, use element's window
const timeoutId = element.win.setTimeout(() => {
  // Do something
}, 1000);

// Clear using same window
element.win.clearTimeout(timeoutId);
```

## API Reference

| API | Description |
|-----|-------------|
| `element.doc` | Document the element belongs to |
| `element.win` | Window the element belongs to |
| `element.instanceOf(Type)` | Cross-window `instanceof` check |
| `event.instanceOf(Type)` | Cross-window event type check |
| `activeWindow` | Currently focused window |
| `activeDocument` | Document of focused window |
| `element.onWindowMigrated(cb)` | Hook for when element moves windows |

## Best Practices

1. **Never use global `document`** for element creation in handlers
2. **Always use `instanceOf()`** instead of `instanceof`
3. **Use element-relative access** (`element.doc`) when you have an element
4. **Handle window migration** for complex renderers (canvas, WebGL)
5. **Test in pop-out windows** - manually test your plugin

## When It Matters

This is critical when your plugin:
- Creates elements dynamically
- Uses `instanceof` checks
- Works with events
- Uses canvas or WebGL
- Has complex DOM manipulation

For simple plugins that just register commands or settings, this may not be relevant.
