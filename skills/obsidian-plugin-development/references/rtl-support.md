# Right-to-Left (RTL) Language Support

Build plugins that work correctly for RTL language users (Arabic, Hebrew, Farsi, etc.).

## Why RTL Matters

RTL languages are spoken by over 600 million people. When users select an RTL interface language, the entire Obsidian UI mirrors horizontally. Plugins must adapt to work correctly.

## RTL Contexts in Obsidian

### 1. App Interface

When user selects an RTL language in Settings → General:
- `.mod-rtl` class added to `body`
- `lang` attribute set on `html` (e.g., `lang="ar"` for Arabic)
- UI mirrors horizontally

### 2. Note Content

- Editor lines get `dir="rtl"` or `dir="ltr"` based on detected language
- Mixed LTR/RTL content is common (RTL text with English terms)
- Reading mode uses `dir="auto"` per block

## CSS: Use Logical Properties

Replace directional properties with logical equivalents:

### Margins and Padding

```css
/* ❌ BAD - directional */
.my-element {
  margin-left: 10px;
  margin-right: 20px;
  padding-left: 15px;
}

/* ✅ GOOD - logical */
.my-element {
  margin-inline-start: 10px;
  margin-inline-end: 20px;
  padding-inline-start: 15px;
}
```

### Positioning

```css
/* ❌ BAD - directional */
.my-element {
  left: 0;
  right: auto;
}

/* ✅ GOOD - logical */
.my-element {
  inset-inline-start: 0;
  inset-inline-end: auto;
}
```

### Borders

```css
/* ❌ BAD - directional */
.my-element {
  border-left: 2px solid red;
}

/* ✅ GOOD - logical */
.my-element {
  border-inline-start: 2px solid red;
}
```

### Float and Text Alignment

```css
/* ❌ BAD - directional */
.my-element {
  float: left;
  text-align: right;
}

/* ✅ GOOD - logical */
.my-element {
  float: inline-start;
  text-align: end;
}
```

## Quick Reference Table

| Directional | Logical |
|-------------|---------|
| `margin-left` | `margin-inline-start` |
| `margin-right` | `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `padding-right` | `padding-inline-end` |
| `border-left` | `border-inline-start` |
| `border-right` | `border-inline-end` |
| `left` | `inset-inline-start` |
| `right` | `inset-inline-end` |
| `float: left` | `float: inline-start` |
| `float: right` | `float: inline-end` |
| `text-align: left` | `text-align: start` |
| `text-align: right` | `text-align: end` |

## RTL-Specific Styling

Target RTL interface with `.mod-rtl`:

```css
/* Default (LTR) */
.my-sidebar {
  /* styles */
}

/* RTL override when needed */
.mod-rtl .my-sidebar {
  /* RTL-specific adjustments */
}
```

## Icons in RTL

Obsidian automatically mirrors icons in RTL mode. To prevent mirroring for symmetric icons:

```css
.mod-rtl svg.svg-icon.my-symmetric-icon {
  transform: unset;
}
```

## The --direction Variable

Use for horizontal calculations where logical properties don't apply:

| Variable | LTR | RTL |
|----------|-----|-----|
| `--direction` | `1` | `-1` |

```css
.my-element {
  transform: translateX(calc(10px * var(--direction)));
}
```

## Bidirectional Text Handling

Use `unicode-bidi` for mixed content:

```css
/* For single-line content that could be LTR or RTL */
.my-filename,
.my-tooltip,
.my-status-text {
  unicode-bidi: plaintext;
}
```

This ensures:
- Correct text direction detection
- Proper ellipsis (…) placement for truncated text

## Fallback Values for Older Browsers

Some users may have older Obsidian versions:

```css
/* Fallback pattern */
.my-element {
  margin-left: 10px;  /* Fallback for old browsers */
  margin-inline-start: 10px;  /* Modern browsers override */
}

/* Feature detection */
@supports (margin-inline-start: 0) {
  .my-element {
    margin-left: unset;
    margin-inline-start: 10px;
  }
}
```

## Complete Example: RTL-Ready Component

```ts
// TypeScript
export class MyPanel {
  constructor(containerEl: HTMLElement) {
    const panel = containerEl.createDiv({ cls: 'my-panel' });

    // Header with icon and title
    const header = panel.createDiv({ cls: 'my-panel-header' });
    setIcon(header.createSpan({ cls: 'my-panel-icon' }), 'folder');
    header.createSpan({ cls: 'my-panel-title', text: 'My Panel' });

    // Content
    const content = panel.createDiv({ cls: 'my-panel-content' });
    content.createEl('p', { text: 'Panel content here' });

    // Footer with actions
    const footer = panel.createDiv({ cls: 'my-panel-footer' });
    footer.createEl('button', { text: 'Cancel', cls: 'my-btn' });
    footer.createEl('button', { text: 'Save', cls: 'my-btn mod-cta' });
  }
}
```

```css
/* styles.css - RTL-ready */
.my-panel {
  display: flex;
  flex-direction: column;
  padding: var(--size-4-4);
  background: var(--background-primary);
  border: 1px solid var(--background-modifier-border);
  border-radius: var(--radius-m);
}

.my-panel-header {
  display: flex;
  align-items: center;
  gap: var(--size-4-2);
  margin-block-end: var(--size-4-3);  /* Logical margin-bottom */
  padding-block-end: var(--size-4-2);
  border-block-end: 1px solid var(--background-modifier-border);
}

.my-panel-icon {
  --icon-size: var(--icon-m);
}

.my-panel-title {
  font-weight: 600;
  unicode-bidi: plaintext;  /* Handle mixed content */
}

.my-panel-content {
  flex: 1;
  margin-block-end: var(--size-4-3);
}

.my-panel-footer {
  display: flex;
  justify-content: flex-end;  /* Use flex-end, works in both directions */
  gap: var(--size-4-2);
}

.my-btn {
  padding: var(--size-4-2) var(--size-4-4);
  border: none;
  border-radius: var(--radius-s);
  cursor: pointer;
}
```

## Testing RTL

1. **Change Obsidian language**: Settings → General → Language → Arabic/Hebrew
2. **Restart Obsidian** (required after language change)
3. **Verify**:
   - Elements mirror correctly
   - Text flows right-to-left
   - Icons appear appropriate
   - Spacing is consistent

## RTL Checklist

- [ ] Use logical CSS properties (`inline-start`, `inline-end`)
- [ ] Use `unicode-bidi: plaintext` for dynamic text
- [ ] Test with RTL interface language
- [ ] Verify icon mirroring (prevent for symmetric icons)
- [ ] Check mixed LTR/RTL content handling
- [ ] Test truncated text shows ellipsis correctly
- [ ] Verify flexbox/grid layouts adapt properly

## Resources

- [Apple RTL Guidelines](https://developer.apple.com/design/human-interface-guidelines/right-to-left)
- [RTL Styling 101](https://rtlstyling.com/)
- [MDN Logical Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values)
