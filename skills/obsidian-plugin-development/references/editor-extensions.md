# Obsidian Editor Extensions (CodeMirror 6)

Editor extensions customize the editing experience in Obsidian's Live Preview mode. Obsidian uses CodeMirror 6 (CM6) as its editor engine.

## When to Use Editor Extensions

- **Markdown Post Processor**: Change how Markdown renders in Reading view
- **Editor Extension**: Change how content looks/behaves in Live Preview (editing mode)

## Registration

Register extensions in `onload()`:

```ts
onload() {
  this.registerEditorExtension([myViewPlugin, myStateField]);
}
```

## Two Main Extension Types

### 1. View Plugins

For viewport-aware extensions. Better performance for large documents.

```ts
import { syntaxTree } from '@codemirror/language';
import { RangeSetBuilder } from '@codemirror/state';
import {
  Decoration,
  DecorationSet,
  EditorView,
  PluginSpec,
  PluginValue,
  ViewPlugin,
  ViewUpdate,
} from '@codemirror/view';

class MyViewPlugin implements PluginValue {
  decorations: DecorationSet;

  constructor(view: EditorView) {
    this.decorations = this.buildDecorations(view);
  }

  update(update: ViewUpdate) {
    if (update.docChanged || update.viewportChanged) {
      this.decorations = this.buildDecorations(update.view);
    }
  }

  destroy() {}

  buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>();

    for (let { from, to } of view.visibleRanges) {
      syntaxTree(view.state).iterate({
        from,
        to,
        enter(node) {
          // Add decorations based on syntax nodes
          if (node.type.name === 'emphasis') {
            builder.add(
              node.from,
              node.to,
              Decoration.mark({ class: 'my-emphasis' })
            );
          }
        },
      });
    }

    return builder.finish();
  }
}

const pluginSpec: PluginSpec<MyViewPlugin> = {
  decorations: (value: MyViewPlugin) => value.decorations,
};

export const myViewPlugin = ViewPlugin.fromClass(MyViewPlugin, pluginSpec);
```

**Use when:**
- Decorations depend only on visible content
- Performance critical for large documents
- No need to track state outside viewport

### 2. State Fields

For managing state across the entire document.

```ts
import { syntaxTree } from '@codemirror/language';
import {
  Extension,
  RangeSetBuilder,
  StateField,
  Transaction,
} from '@codemirror/state';
import { Decoration, DecorationSet, EditorView } from '@codemirror/view';

export const myStateField = StateField.define<DecorationSet>({
  create(state): DecorationSet {
    return Decoration.none;
  },

  update(oldState: DecorationSet, transaction: Transaction): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>();

    syntaxTree(transaction.state).iterate({
      enter(node) {
        if (node.type.name === 'emphasis') {
          builder.add(
            node.from,
            node.to,
            Decoration.mark({ class: 'my-emphasis' })
          );
        }
      },
    });

    return builder.finish();
  },

  provide(field: StateField<DecorationSet>): Extension {
    return EditorView.decorations.from(field);
  },
});
```

**Use when:**
- Need to track decorations outside viewport
- Changes could affect viewport content (e.g., adding line breaks)
- Spell-checking entire document

## Decoration Types

### Mark Decorations
Style existing text:

```ts
Decoration.mark({ class: 'highlight' })
Decoration.mark({ attributes: { style: 'color: red' } })
```

### Widget Decorations
Insert custom HTML elements:

```ts
class MyWidget extends WidgetType {
  toDOM(view: EditorView): HTMLElement {
    const span = document.createElement('span');
    span.innerText = '✓';
    return span;
  }
}

Decoration.widget({ widget: new MyWidget() })
```

### Replace Decorations
Hide or replace content:

```ts
Decoration.replace({
  widget: new MyWidget()  // Replace with widget
})

Decoration.replace({})  // Just hide content
```

### Line Decorations
Style entire lines:

```ts
Decoration.line({ class: 'my-line-class' })
```

## State Effects

For custom state changes with undo/redo support:

```ts
import { StateEffect, StateField } from '@codemirror/state';

// Define effect
const addHighlight = StateEffect.define<{ from: number; to: number }>();

// State field that responds to effect
const highlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(highlights, tr) {
    highlights = highlights.map(tr.changes);
    for (let e of tr.effects) {
      if (e.is(addHighlight)) {
        highlights = highlights.update({
          add: [Decoration.mark({ class: 'highlight' }).range(e.value.from, e.value.to)]
        });
      }
    }
    return highlights;
  },
  provide: f => EditorView.decorations.from(f)
});

// Dispatch effect
view.dispatch({
  effects: addHighlight.of({ from: 0, to: 10 })
});
```

## Accessing CodeMirror from Obsidian

```ts
// Get EditorView from MarkdownView
const view = this.app.workspace.getActiveViewOfType(MarkdownView);
if (view) {
  const editorView = (view.editor as any).cm as EditorView;

  // Now you can dispatch transactions
  editorView.dispatch({
    effects: myEffect.of(data)
  });
}
```

## Syntax Tree Navigation

Use `syntaxTree` to find Markdown elements:

```ts
import { syntaxTree } from '@codemirror/language';

syntaxTree(state).iterate({
  from: 0,
  to: state.doc.length,
  enter(node) {
    console.log(node.type.name, node.from, node.to);
    // Common types: Document, Paragraph, emphasis, strong,
    // link, list, list-item, code, blockquote, heading
  }
});
```

## Best Practices

1. **Viewport-aware**: Use `view.visibleRanges` in view plugins
2. **Efficient updates**: Only rebuild on `docChanged` or `viewportChanged`
3. **Cleanup**: Implement `destroy()` in view plugins
4. **Sorted ranges**: Add decorations in document order to RangeSetBuilder
5. **Map through changes**: Use `.map(tr.changes)` on DecorationSets in state fields

## When NOT to Use

- Simple text highlighting → Use CSS with Markdown post processor
- Reading view only → Use Markdown post processor
- No Live Preview needed → Simpler alternatives exist

## References

- [CodeMirror 6 Documentation](https://codemirror.net/docs/)
- [Decorating the Document](https://codemirror.net/docs/guide/#decorating-the-document)
