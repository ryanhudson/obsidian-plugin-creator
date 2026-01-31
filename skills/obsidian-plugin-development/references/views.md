# Views and Workspace Guide

Complete guide to creating custom views and managing the Obsidian workspace.

## Understanding the Workspace

The workspace is a tree structure containing all visible content:

```
Workspace
├── Left Split (sidebar)
│   └── Tabs
│       ├── Leaf (file explorer)
│       └── Leaf (search)
├── Root Split (main area)
│   ├── Leaf (editor)
│   └── Split (horizontal)
│       ├── Leaf (editor)
│       └── Leaf (editor)
└── Right Split (sidebar)
    └── Tabs
        ├── Leaf (backlinks)
        └── Leaf (outline)
```

**Key concepts:**
- **Workspace**: The entire content configuration
- **Split**: Parent that displays children side by side (vertical or horizontal)
- **Tabs**: Parent that shows one child at a time with tab headers
- **Leaf**: Container for a single view

## Creating Custom Views

### Basic ItemView

```ts
import { ItemView, WorkspaceLeaf } from 'obsidian';

export const VIEW_TYPE_EXAMPLE = 'example-view';

export class ExampleView extends ItemView {
  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  // Required: unique identifier for this view type
  getViewType(): string {
    return VIEW_TYPE_EXAMPLE;
  }

  // Required: display name shown in tab header
  getDisplayText(): string {
    return 'Example View';
  }

  // Optional: icon for the tab (Lucide icon name)
  getIcon(): string {
    return 'layout-dashboard';
  }

  // Called when view is opened
  async onOpen(): Promise<void> {
    const container = this.contentEl;
    container.empty();
    container.addClass('my-view-container');

    container.createEl('h2', { text: 'My Custom View' });
    container.createEl('p', { text: 'View content goes here' });
  }

  // Called when view is closed - cleanup resources
  async onClose(): Promise<void> {
    // Clean up timers, event listeners, etc.
  }
}
```

### View Registration

Register views in your plugin's `onload`:

```ts
import { Plugin, WorkspaceLeaf } from 'obsidian';
import { ExampleView, VIEW_TYPE_EXAMPLE } from './view';

export default class MyPlugin extends Plugin {
  async onload() {
    // Register the view type
    this.registerView(
      VIEW_TYPE_EXAMPLE,
      (leaf) => new ExampleView(leaf)
    );

    // Add a command to open the view
    this.addCommand({
      id: 'open-example-view',
      name: 'Open Example View',
      callback: () => this.activateView()
    });

    // Add ribbon icon
    this.addRibbonIcon('layout-dashboard', 'Open Example', () => {
      this.activateView();
    });
  }

  async onunload() {
    // Optional: close all views of this type when plugin unloads
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_EXAMPLE);
  }

  async activateView(): Promise<void> {
    const { workspace } = this.app;

    // Check if view already exists
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_EXAMPLE)[0];

    if (!leaf) {
      // Create new leaf in right sidebar
      leaf = workspace.getRightLeaf(false)!;
      await leaf.setViewState({
        type: VIEW_TYPE_EXAMPLE,
        active: true
      });
    }

    // Reveal and focus the leaf
    workspace.revealLeaf(leaf);
  }
}
```

## Opening Views in Different Locations

### Right Sidebar

```ts
const leaf = workspace.getRightLeaf(false);  // false = same split
// const leaf = workspace.getRightLeaf(true);  // true = new split
await leaf.setViewState({ type: VIEW_TYPE, active: true });
workspace.revealLeaf(leaf);
```

### Left Sidebar

```ts
const leaf = workspace.getLeftLeaf(false);
await leaf.setViewState({ type: VIEW_TYPE, active: true });
workspace.revealLeaf(leaf);
```

### Main Editor Area (New Tab)

```ts
const leaf = workspace.getLeaf(true);  // true = new tab
await leaf.setViewState({ type: VIEW_TYPE, active: true });
```

### Split Current View

```ts
const leaf = workspace.getLeaf('split');  // Split active leaf
await leaf.setViewState({ type: VIEW_TYPE, active: true });
```

### Pop-out Window

```ts
const leaf = workspace.openPopoutLeaf();
await leaf.setViewState({ type: VIEW_TYPE, active: true });
```

### Ensure Sidebar Leaf (v1.7.5+)

The `ensureSideLeaf` method provides the cleanest way to manage sidebar views:

```ts
// Opens existing view or creates in right sidebar
const leaf = await workspace.ensureSideLeaf(VIEW_TYPE, 'right', { reveal: true });
```

## View State and Serialization

Views can persist and restore state across sessions.

### Saving State

```ts
export class StatefulView extends ItemView {
  private data: { filter: string; sortOrder: string } = {
    filter: '',
    sortOrder: 'name'
  };

  // Called when Obsidian saves workspace
  getState(): any {
    return {
      filter: this.data.filter,
      sortOrder: this.data.sortOrder
    };
  }

  // Called when view is restored
  async setState(state: any, result: ViewStateResult): Promise<void> {
    if (state) {
      this.data.filter = state.filter ?? '';
      this.data.sortOrder = state.sortOrder ?? 'name';
    }
    // Rebuild UI with restored state
    this.render();
  }

  // Optional: ephemeral state (scroll position, etc.)
  getEphemeralState(): any {
    return {
      scrollTop: this.contentEl.scrollTop
    };
  }

  setEphemeralState(state: any): void {
    if (state?.scrollTop) {
      this.contentEl.scrollTop = state.scrollTop;
    }
  }
}
```

### ViewStateResult

The `setState` method receives a result object for signaling:

```ts
async setState(state: any, result: ViewStateResult): Promise<void> {
  // result.history indicates if this is history navigation
  // Currently not widely used but available for future features
  super.setState(state, result);
}
```

## Deferred Views (v1.7.2+)

Obsidian loads views lazily for performance. Views start as `DeferredView` until visible.

### Safe View Access

```ts
// BAD - May get DeferredView
const leaf = workspace.getLeavesOfType('my-view')[0];
const view = leaf.view as MyView;  // Could be DeferredView!

// GOOD - Use instanceof check
const leaf = workspace.getLeavesOfType('my-view')[0];
if (leaf?.view instanceof MyView) {
  // Safe to use
}

// GOOD - Reveal first (triggers load)
const leaf = workspace.getLeavesOfType('my-view')[0];
if (leaf) {
  await workspace.revealLeaf(leaf);  // Loads the view
  if (leaf.view instanceof MyView) {
    // Now safe
  }
}
```

### Force Load Without Reveal

For advanced cases where you need view access without showing it:

```ts
import { requireApiVersion } from 'obsidian';

const leaves = workspace.getLeavesOfType('my-view');
for (const leaf of leaves) {
  if (requireApiVersion('1.7.2')) {
    await leaf.loadIfDeferred();  // Force load
  }
  // Now safe to access view
}
```

**Warning**: `loadIfDeferred` removes the performance benefit. Use sparingly.

### Check if Deferred

```ts
if (leaf.isDeferred) {
  // View not yet loaded
}
```

## Iterating Workspace Leaves

### All Leaves

```ts
workspace.iterateAllLeaves((leaf) => {
  console.log(leaf.getViewState().type);
});
```

### Leaves of Specific Type

```ts
const myLeaves = workspace.getLeavesOfType(VIEW_TYPE_EXAMPLE);
for (const leaf of myLeaves) {
  if (leaf.view instanceof ExampleView) {
    leaf.view.refresh();
  }
}
```

### Root Leaves Only (Excluding Sidebars)

```ts
workspace.iterateRootLeaves((leaf) => {
  // Only main content area leaves
});
```

## Leaf Management

### Remove a Leaf

```ts
leaf.detach();
```

### Remove All Leaves of Type

```ts
workspace.detachLeavesOfType(VIEW_TYPE_EXAMPLE);
```

### Link Views (Grouped Navigation)

```ts
// Leaves in same group navigate together
leaf1.setGroup('my-group');
leaf2.setGroup('my-group');
```

### Get Active Leaf

```ts
const activeLeaf = workspace.activeLeaf;
// Or more specifically:
const markdownLeaf = workspace.getActiveViewOfType(MarkdownView)?.leaf;
```

## View Types

### ItemView

Base class for custom views. Use for dashboards, panels, custom UIs.

```ts
class MyItemView extends ItemView {
  contentEl: HTMLElement;  // Container for your content

  getViewType(): string;
  getDisplayText(): string;
  getIcon(): string;
  async onOpen(): Promise<void>;
  async onClose(): Promise<void>;
}
```

### FileView

For views that display a file. Provides file-related functionality.

```ts
class MyFileView extends FileView {
  file: TFile;

  canAcceptExtension(extension: string): boolean;
  getViewType(): string;
  onLoadFile(file: TFile): Promise<void>;
  onUnloadFile(file: TFile): void;
}
```

### TextFileView

For text-based file views with built-in data handling.

```ts
class MyTextView extends TextFileView {
  data: string;  // File content

  getViewData(): string;
  setViewData(data: string, clear: boolean): void;
  clear(): void;
}
```

### EditableFileView

For views with editable content and save functionality.

```ts
class MyEditableView extends EditableFileView {
  requestSave(): void;  // Mark dirty, triggers save
}
```

## View Actions (Header Buttons)

Add action buttons to the view header:

```ts
async onOpen() {
  // Add refresh button to view header
  this.addAction('refresh-cw', 'Refresh', () => {
    this.refresh();
  });

  // Add settings button
  this.addAction('settings', 'Settings', () => {
    this.openSettings();
  });

  // Actions appear right-to-left
}
```

## Bases Views (v1.8+)

Create custom views for the Bases core plugin:

```ts
import { BasesView, QueryController } from 'obsidian';

export const BASES_VIEW_TYPE = 'my-bases-view';

export class MyBasesView extends BasesView {
  readonly type = BASES_VIEW_TYPE;
  private containerEl: HTMLElement;

  constructor(controller: QueryController, parentEl: HTMLElement) {
    super(controller);
    this.containerEl = parentEl.createDiv('my-bases-view');
  }

  // Called when data changes
  public onDataUpdated(): void {
    this.containerEl.empty();

    // Access grouped data
    for (const group of this.data.groupedData) {
      const groupEl = this.containerEl.createDiv('group');

      for (const entry of group.entries) {
        // entry.file - the TFile
        // entry.getValue(propertyName) - get property value
        const title = entry.getValue('title').toString();
        groupEl.createEl('div', { text: title });
      }
    }
  }
}

// Registration in plugin
this.registerBasesView(BASES_VIEW_TYPE, {
  name: 'My View',
  icon: 'layout-list',
  factory: (controller, containerEl) => {
    new MyBasesView(controller, containerEl);
  },
  options: () => ([
    {
      type: 'text',
      displayName: 'Separator',
      key: 'separator',
      default: ' - '
    }
  ])
});
```

## Workspace Events

### Active Leaf Changed

```ts
this.registerEvent(
  workspace.on('active-leaf-change', (leaf) => {
    if (leaf?.view instanceof MarkdownView) {
      console.log('Active file:', leaf.view.file?.path);
    }
  })
);
```

### Layout Changed

```ts
this.registerEvent(
  workspace.on('layout-change', () => {
    // Workspace structure changed
  })
);
```

### Window Opened/Closed

```ts
this.registerEvent(
  workspace.on('window-open', (win, window) => {
    // New pop-out window
  })
);

this.registerEvent(
  workspace.on('window-close', (win, window) => {
    // Pop-out closed
  })
);
```

## Common Patterns

### Singleton View

Only allow one instance of your view:

```ts
async activateView() {
  const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
  if (existing) {
    this.app.workspace.revealLeaf(existing);
    return;
  }

  const leaf = this.app.workspace.getRightLeaf(false)!;
  await leaf.setViewState({ type: VIEW_TYPE, active: true });
  this.app.workspace.revealLeaf(leaf);
}
```

### View with Loading State

```ts
class AsyncView extends ItemView {
  async onOpen() {
    this.contentEl.empty();
    this.contentEl.createEl('div', {
      text: 'Loading...',
      cls: 'loading-message'
    });

    try {
      const data = await this.loadData();
      this.renderContent(data);
    } catch (e) {
      this.contentEl.empty();
      this.contentEl.createEl('div', {
        text: 'Error loading data',
        cls: 'error-message'
      });
    }
  }

  private renderContent(data: any) {
    this.contentEl.empty();
    // Render actual content
  }
}
```

### Responsive View

```ts
class ResponsiveView extends ItemView {
  async onOpen() {
    this.render();
  }

  // Called when leaf is resized
  onResize() {
    const width = this.contentEl.clientWidth;
    this.contentEl.toggleClass('narrow', width < 400);
    this.contentEl.toggleClass('wide', width >= 600);
  }
}
```

### View with Navigation

```ts
class NavigableView extends ItemView {
  private history: string[] = [];
  private currentIndex = -1;

  navigateTo(path: string) {
    // Trim forward history
    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(path);
    this.currentIndex++;
    this.render(path);
  }

  goBack() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.render(this.history[this.currentIndex]);
    }
  }

  goForward() {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      this.render(this.history[this.currentIndex]);
    }
  }
}
```

## Best Practices

1. **Never store view references**: Use `getLeavesOfType()` to access views
2. **Always check instanceof**: Especially with deferred views
3. **Clean up in onClose**: Remove event listeners, clear timers
4. **Use getState/setState**: For persistent view state
5. **Handle resize**: Implement `onResize` for responsive layouts
6. **Add view actions**: Provide header buttons for common operations
7. **Register in onload**: And optionally detach in onunload
8. **Use CSS classes**: Prefix with your plugin name

## Debugging Views

Open DevTools and inspect:

```ts
// Log all views
app.workspace.iterateAllLeaves(leaf => {
  console.log(leaf.getViewState().type, leaf.view);
});

// Get your view instance
const view = app.workspace.getLeavesOfType('my-view')[0]?.view;
```
