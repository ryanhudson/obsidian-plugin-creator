# Markdown Post Processing

Markdown post processors modify how Markdown renders in **Reading view**. They run after Markdown is converted to HTML.

## When to Use

- **Reading view changes** → Markdown post processor
- **Live Preview changes** → Editor extension (see editor-extensions.md)

## Basic Post Processor

```ts
import { Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    this.registerMarkdownPostProcessor((element, context) => {
      // element: The rendered HTML element
      // context: MarkdownPostProcessorContext with file info

      const codeBlocks = element.findAll('code');
      for (const code of codeBlocks) {
        // Modify code elements
        code.addClass('my-custom-class');
      }
    });
  }
}
```

## Emoji Replacement Example

Replace `:emoji:` codes with actual emojis:

```ts
const EMOJIS: Record<string, string> = {
  ':+1:': '👍',
  ':smile:': '😄',
  ':heart:': '❤️',
};

this.registerMarkdownPostProcessor((element, context) => {
  const codeBlocks = element.findAll('code');

  for (const codeBlock of codeBlocks) {
    const text = codeBlock.innerText.trim();
    if (text[0] === ':' && text[text.length - 1] === ':') {
      const emojiEl = codeBlock.createSpan({
        text: EMOJIS[text] ?? text,
      });
      codeBlock.replaceWith(emojiEl);
    }
  }
});
```

## Custom Code Block Processors

Create custom fenced code blocks (like Mermaid diagrams):

````ts
// Register a 'csv' code block processor
this.registerMarkdownCodeBlockProcessor('csv', (source, el, ctx) => {
  // source: The raw text inside the code block
  // el: Container element to render into
  // ctx: Context with file info

  const rows = source.split('\n').filter(row => row.length > 0);

  const table = el.createEl('table');
  const body = table.createEl('tbody');

  for (const rowData of rows) {
    const cols = rowData.split(',');
    const row = body.createEl('tr');

    for (const col of cols) {
      row.createEl('td', { text: col.trim() });
    }
  }
});
````

Usage in Markdown:

````md
```csv
Name,Age,City
Alice,30,NYC
Bob,25,LA
```
````

## Priority and Ordering

Post processors run in registration order. Use priority for control:

```ts
// Lower priority = runs earlier
this.registerMarkdownPostProcessor((el, ctx) => {
  // This runs first
}, 0);

this.registerMarkdownPostProcessor((el, ctx) => {
  // This runs second
}, 100);
```

## Context Information

The context provides file information:

```ts
this.registerMarkdownPostProcessor((element, context) => {
  // Source file path
  const filePath = context.sourcePath;

  // Get frontmatter
  const frontmatter = context.frontmatter;

  // Get section info (for partial renders)
  const sectionInfo = context.getSectionInfo(element);
  if (sectionInfo) {
    console.log('Lines:', sectionInfo.lineStart, sectionInfo.lineEnd);
  }
});
```

## Common Patterns

### Link Transformation

```ts
this.registerMarkdownPostProcessor((el, ctx) => {
  const links = el.findAll('a');
  for (const link of links) {
    const href = link.getAttribute('href');
    if (href?.startsWith('http')) {
      link.setAttribute('target', '_blank');
      link.addClass('external-link');
    }
  }
});
```

### Image Processing

```ts
this.registerMarkdownPostProcessor((el, ctx) => {
  const images = el.findAll('img');
  for (const img of images) {
    img.addClass('my-image-class');
    // Add click handler, lazy loading, etc.
  }
});
```

### Custom Syntax

Process custom syntax patterns:

```ts
this.registerMarkdownPostProcessor((el, ctx) => {
  // Find all text nodes
  const walker = document.createTreeWalker(
    el,
    NodeFilter.SHOW_TEXT,
    null
  );

  const nodesToReplace: { node: Text; replacement: HTMLElement }[] = [];

  let node: Text | null;
  while ((node = walker.nextNode() as Text)) {
    const text = node.textContent || '';
    // Match custom pattern like [[button:Click Me]]
    const match = text.match(/\[\[button:(.+?)\]\]/);
    if (match) {
      const button = createEl('button', { text: match[1] });
      nodesToReplace.push({ node, replacement: button });
    }
  }

  for (const { node, replacement } of nodesToReplace) {
    node.parentNode?.replaceChild(replacement, node);
  }
});
```

## Async Processing

For async operations, return a Promise:

```ts
this.registerMarkdownPostProcessor(async (el, ctx) => {
  const codeBlocks = el.findAll('code.language-fetch');

  for (const block of codeBlocks) {
    const url = block.innerText;
    try {
      const response = await fetch(url);
      const data = await response.text();
      block.setText(data);
    } catch (e) {
      block.setText('Failed to fetch');
    }
  }
});
```

## Best Practices

1. **Performance**: Keep processing fast - runs on every render
2. **Specificity**: Target specific elements, don't traverse entire DOM
3. **Cleanup**: Post processors don't need explicit cleanup
4. **Idempotent**: May run multiple times on same content
5. **Reading view only**: These don't affect editing or Live Preview
6. **Use code blocks**: For complex custom syntax, prefer code block processors

## Comparison: Post Processor vs Editor Extension

| Feature | Post Processor | Editor Extension |
|---------|---------------|------------------|
| Affects | Reading view | Live Preview (editing) |
| Complexity | Simple | Complex (CM6 knowledge) |
| Input | HTML elements | Document state/syntax tree |
| Use case | Rendering changes | Editing experience |
