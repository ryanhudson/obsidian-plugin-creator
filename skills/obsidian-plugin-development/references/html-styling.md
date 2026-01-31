# HTML Elements and Styling

Create and style custom UI elements in Obsidian plugins.

## Creating Elements

Obsidian extends `HTMLElement` with helper methods:

### Basic Element Creation

```ts
// Create element as child
const heading = containerEl.createEl('h1', { text: 'My Heading' });

// With options
const div = containerEl.createEl('div', {
  text: 'Content',
  cls: 'my-class',
  attr: { 'data-id': '123' }
});

// Nested elements
const book = containerEl.createEl('div', { cls: 'book' });
book.createEl('div', { text: 'Title', cls: 'book__title' });
book.createEl('small', { text: 'Author', cls: 'book__author' });
```

### Element Options

```ts
containerEl.createEl('div', {
  text: 'Text content',           // innerText
  cls: 'my-class',                // Single class
  cls: ['class1', 'class2'],      // Multiple classes
  attr: {                         // HTML attributes
    'id': 'my-id',
    'data-value': '42'
  }
});
```

### Shorthand Methods

```ts
// createSpan, createDiv convenience methods
const span = containerEl.createSpan({ text: 'Hello' });
const div = containerEl.createDiv({ cls: 'container' });
```

## Styling with CSS

### Create styles.css

Add `styles.css` to your plugin root:

```css
/* styles.css */
.my-plugin-container {
  padding: 16px;
}

.my-plugin-button {
  background: var(--interactive-accent);
  color: var(--text-on-accent);
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
}

.my-plugin-button:hover {
  background: var(--interactive-accent-hover);
}
```

### Apply Classes

```ts
const button = containerEl.createEl('button', {
  text: 'Click me',
  cls: 'my-plugin-button'
});
```

## Obsidian CSS Variables

Use Obsidian's CSS variables for consistent theming:

### Colors

```css
/* Backgrounds */
var(--background-primary)          /* Main background */
var(--background-secondary)        /* Sidebar background */
var(--background-modifier-border)  /* Borders */
var(--background-modifier-hover)   /* Hover states */

/* Text */
var(--text-normal)                 /* Main text */
var(--text-muted)                  /* Secondary text */
var(--text-faint)                  /* Tertiary text */
var(--text-on-accent)              /* Text on accent background */

/* Interactive */
var(--interactive-accent)          /* Accent color (buttons) */
var(--interactive-accent-hover)    /* Accent hover */
var(--interactive-normal)          /* Default interactive */
var(--interactive-hover)           /* Interactive hover */
```

### Typography

```css
var(--font-text)                   /* Body font */
var(--font-monospace)              /* Code font */
var(--font-ui-small)               /* Small UI text */
var(--font-ui-medium)              /* Medium UI text */
var(--font-ui-large)               /* Large UI text */
```

### Spacing

```css
var(--size-4-1)   /* 4px */
var(--size-4-2)   /* 8px */
var(--size-4-3)   /* 12px */
var(--size-4-4)   /* 16px */
/* etc. */
```

## Conditional Styling

Toggle classes dynamically:

```ts
// Add/remove class based on condition
element.toggleClass('danger', status === 'error');
element.toggleClass('active', isSelected);

// Multiple classes
element.addClass('class1', 'class2');
element.removeClass('old-class');
```

## Common Patterns

### Card Component

```ts
// TypeScript
const card = containerEl.createEl('div', { cls: 'my-card' });
card.createEl('h3', { text: title, cls: 'my-card__title' });
card.createEl('p', { text: description, cls: 'my-card__body' });
```

```css
/* styles.css */
.my-card {
  background: var(--background-secondary);
  border: 1px solid var(--background-modifier-border);
  border-radius: 8px;
  padding: var(--size-4-4);
  margin-bottom: var(--size-4-3);
}

.my-card__title {
  margin: 0 0 var(--size-4-2) 0;
  color: var(--text-normal);
}

.my-card__body {
  color: var(--text-muted);
  margin: 0;
}
```

### Input Field

```css
.my-input {
  background: var(--background-primary);
  border: 1px solid var(--background-modifier-border);
  border-radius: 4px;
  padding: var(--size-4-2) var(--size-4-3);
  color: var(--text-normal);
  font-family: var(--font-text);
}

.my-input:focus {
  border-color: var(--interactive-accent);
  outline: none;
}

.my-input::placeholder {
  color: var(--text-faint);
}
```

### List Item

```css
.my-list-item {
  display: flex;
  align-items: center;
  padding: var(--size-4-2);
  border-radius: 4px;
  cursor: pointer;
}

.my-list-item:hover {
  background: var(--background-modifier-hover);
}

.my-list-item.is-selected {
  background: var(--interactive-accent);
  color: var(--text-on-accent);
}
```

## Working with Events

```ts
const button = containerEl.createEl('button', { text: 'Click' });

// Register event (auto-cleanup)
this.registerDomEvent(button, 'click', (event) => {
  new Notice('Clicked!');
});

// Or with element.on (simpler syntax, delegates)
button.on('click', 'button', (event) => {
  new Notice('Clicked!');
});
```

## Empty and Rebuild

```ts
// Clear container before rebuilding UI
display() {
  const { containerEl } = this;
  containerEl.empty();  // Remove all children

  // Rebuild UI
  containerEl.createEl('h1', { text: 'Rebuilt' });
}
```

## Best Practices

1. **Prefix classes**: Use plugin-specific prefix (`my-plugin-*`)
2. **Use CSS variables**: Ensure theme compatibility
3. **Avoid `!important`**: Work with Obsidian's cascade
4. **Clean up events**: Use `registerDomEvent` for automatic cleanup
5. **Empty before rebuild**: Call `containerEl.empty()` when refreshing
6. **BEM naming**: Use Block-Element-Modifier pattern
7. **Test themes**: Verify with light and dark themes

## Debugging Styles

Open DevTools (Ctrl+Shift+I / Cmd+Option+I):
- Inspect elements to see applied styles
- Check computed styles tab
- Toggle classes in Elements panel
- Use CSS variable autocomplete
