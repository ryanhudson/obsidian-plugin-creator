/**
 * Sample Editor Extension (CodeMirror 6)
 *
 * Demonstrates:
 * - State fields for tracking data
 * - View plugins for DOM manipulation
 * - Decorations (line, mark, widget)
 * - Editor extension registration
 * - Viewport-aware rendering for performance
 */

import { Plugin, editorLivePreviewField } from 'obsidian';
import {
  EditorView,
  Decoration,
  DecorationSet,
  ViewPlugin,
  ViewUpdate,
  WidgetType
} from '@codemirror/view';
import {
  StateField,
  StateEffect,
  RangeSetBuilder,
  Extension
} from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';

// ============================================
// Example 1: Highlight Lines with TODO
// ============================================

/**
 * State field that tracks TODO line positions
 */
const todoLineField = StateField.define<DecorationSet>({
  create(state): DecorationSet {
    return buildTodoDecorations(EditorView.prototype as any);
  },
  update(decorations, transaction): DecorationSet {
    // Rebuild on document changes
    if (transaction.docChanged) {
      return buildTodoDecorations(transaction.state as any);
    }
    return decorations;
  },
  provide(field): Extension {
    return EditorView.decorations.from(field);
  }
});

function buildTodoDecorations(state: any): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const doc = state.doc;

  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    if (line.text.includes('TODO')) {
      builder.add(
        line.from,
        line.from,
        Decoration.line({ class: 'cm-todo-line' })
      );
    }
  }

  return builder.finish();
}

// ============================================
// Example 2: Inline Word Count Widget
// ============================================

/**
 * Widget that shows word count at end of document
 */
class WordCountWidget extends WidgetType {
  constructor(readonly count: number) {
    super();
  }

  toDOM(): HTMLElement {
    const span = document.createElement('span');
    span.className = 'cm-word-count-widget';
    span.textContent = `${this.count} words`;
    return span;
  }

  // Widgets with same count are equal (avoids unnecessary DOM updates)
  eq(other: WordCountWidget): boolean {
    return this.count === other.count;
  }
}

/**
 * View plugin that adds word count widget
 */
const wordCountPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.buildDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = this.buildDecorations(update.view);
      }
    }

    buildDecorations(view: EditorView): DecorationSet {
      const content = view.state.doc.toString();
      const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;

      // Add widget at end of document
      const endPos = view.state.doc.length;

      return Decoration.set([
        Decoration.widget({
          widget: new WordCountWidget(wordCount),
          side: 1 // After the position
        }).range(endPos)
      ]);
    }
  },
  {
    decorations: (v) => v.decorations
  }
);

// ============================================
// Example 3: Highlight Matching Brackets
// ============================================

/**
 * View plugin for highlighting text patterns (viewport-aware)
 */
const highlightPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.buildDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = this.buildDecorations(update.view);
      }
    }

    buildDecorations(view: EditorView): DecorationSet {
      const builder = new RangeSetBuilder<Decoration>();

      // Only process visible ranges for performance
      for (const { from, to } of view.visibleRanges) {
        const text = view.state.doc.sliceString(from, to);

        // Find [[wikilinks]]
        const regex = /\[\[([^\]]+)\]\]/g;
        let match;

        while ((match = regex.exec(text)) !== null) {
          const start = from + match.index;
          const end = start + match[0].length;

          builder.add(
            start,
            end,
            Decoration.mark({ class: 'cm-wikilink-highlight' })
          );
        }
      }

      return builder.finish();
    }
  },
  {
    decorations: (v) => v.decorations
  }
);

// ============================================
// Example 4: Syntax Tree-Based Highlighting
// ============================================

/**
 * View plugin that uses syntax tree for accurate parsing
 */
const syntaxHighlightPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.buildDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = this.buildDecorations(update.view);
      }
    }

    buildDecorations(view: EditorView): DecorationSet {
      const builder = new RangeSetBuilder<Decoration>();

      // Iterate syntax tree in visible range
      for (const { from, to } of view.visibleRanges) {
        syntaxTree(view.state).iterate({
          from,
          to,
          enter(node) {
            // Highlight code blocks
            if (node.name === 'FencedCode') {
              builder.add(
                node.from,
                node.from,
                Decoration.line({ class: 'cm-code-block-line' })
              );
            }

            // Highlight headings
            if (node.name.startsWith('ATXHeading')) {
              builder.add(
                node.from,
                node.to,
                Decoration.mark({ class: 'cm-heading-highlight' })
              );
            }
          }
        });
      }

      return builder.finish();
    }
  },
  {
    decorations: (v) => v.decorations
  }
);

// ============================================
// Example 5: Live Preview Aware Extension
// ============================================

/**
 * Extension that behaves differently in Live Preview vs Source mode
 */
const livePreviewAwarePlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.buildDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = this.buildDecorations(update.view);
      }
    }

    buildDecorations(view: EditorView): DecorationSet {
      // Check if in Live Preview mode
      const isLivePreview = view.state.field(editorLivePreviewField);

      if (!isLivePreview) {
        // Source mode - show all syntax
        return Decoration.none;
      }

      // Live Preview mode - hide certain syntax
      const builder = new RangeSetBuilder<Decoration>();

      // Example: hide front matter delimiters
      const doc = view.state.doc;
      const firstLine = doc.line(1);

      if (firstLine.text === '---') {
        // Find closing ---
        for (let i = 2; i <= doc.lines; i++) {
          const line = doc.line(i);
          if (line.text === '---') {
            // Hide entire frontmatter in live preview
            builder.add(
              firstLine.from,
              line.to,
              Decoration.replace({})
            );
            break;
          }
        }
      }

      return builder.finish();
    }
  },
  {
    decorations: (v) => v.decorations
  }
);

// ============================================
// Plugin Registration
// ============================================

export default class EditorExtensionPlugin extends Plugin {
  async onload() {
    // Register all extensions
    this.registerEditorExtension([
      todoLineField,
      wordCountPlugin,
      highlightPlugin,
      // syntaxHighlightPlugin,  // Uncomment to enable
      // livePreviewAwarePlugin, // Uncomment to enable
    ]);

    // Add command to toggle extensions
    this.addCommand({
      id: 'toggle-todo-highlight',
      name: 'Toggle TODO highlighting',
      callback: () => {
        // Note: Toggling requires reconfiguring extensions
        // This is a simplified example
        console.log('Toggle TODO highlighting');
      }
    });
  }
}

// ============================================
// Styles (add to styles.css)
// ============================================

/*
.cm-todo-line {
  background-color: rgba(255, 200, 0, 0.2);
}

.cm-word-count-widget {
  display: inline-block;
  margin-left: 1em;
  padding: 2px 8px;
  background: var(--background-secondary);
  border-radius: 4px;
  font-size: var(--font-ui-small);
  color: var(--text-muted);
}

.cm-wikilink-highlight {
  background-color: rgba(100, 150, 255, 0.15);
  border-radius: 2px;
}

.cm-code-block-line {
  background-color: var(--background-secondary);
}

.cm-heading-highlight {
  font-weight: bold;
}
*/
