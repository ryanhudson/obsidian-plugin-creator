# Svelte Integration for Obsidian Plugins

Complete guide to using Svelte 5 in Obsidian plugins with modern runes syntax.

## Why Svelte?

Svelte compiles components to optimized vanilla JavaScript:
- No virtual DOM overhead
- Smaller bundle size than React
- Built-in scoped CSS
- Reactive by default
- Excellent TypeScript support

## Setup

### 1. Install Dependencies

```bash
npm install --save-dev svelte svelte-preprocess esbuild-svelte svelte-check
```

Svelte requires TypeScript 5.0+:
```bash
npm install typescript@~5.0.0
```

### 2. Configure TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "strict": true
    // ... other options
  },
  "include": [
    "**/*.ts",
    "**/*.svelte"
  ]
}
```

### 3. Configure esbuild

```js
// esbuild.config.mjs
import esbuild from 'esbuild';
import esbuildSvelte from 'esbuild-svelte';
import { sveltePreprocess } from 'svelte-preprocess';

const prod = process.argv[2] === 'production';

const context = await esbuild.context({
  entryPoints: ['src/main.ts'],
  bundle: true,
  external: ['obsidian'],
  format: 'cjs',
  target: 'es2018',
  outfile: 'main.js',
  minify: prod,
  sourcemap: prod ? false : 'inline',
  plugins: [
    esbuildSvelte({
      compilerOptions: { css: 'injected' },
      preprocess: sveltePreprocess(),
    }),
  ],
});

if (prod) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
```

### 4. Add Type Checking Script

```json
// package.json
{
  "scripts": {
    "dev": "node esbuild.config.mjs",
    "build": "node esbuild.config.mjs production",
    "svelte-check": "svelte-check --tsconfig tsconfig.json"
  }
}
```

## Svelte 5 Component Syntax

Svelte 5 uses "runes" for reactivity (`$state`, `$derived`, `$effect`, `$props`).

### Basic Component

```svelte
<!-- Counter.svelte -->
<script lang="ts">
  // Props using $props rune
  interface Props {
    initialCount?: number;
    label?: string;
  }

  let { initialCount = 0, label = 'Count' }: Props = $props();

  // Reactive state using $state rune
  let count = $state(initialCount);

  // Derived values using $derived rune
  let doubled = $derived(count * 2);

  // Export functions for parent access
  export function increment() {
    count += 1;
  }

  export function reset() {
    count = initialCount;
  }
</script>

<div class="counter">
  <span class="label">{label}: {count}</span>
  <span class="derived">(doubled: {doubled})</span>
  <button onclick={() => count++}>+</button>
  <button onclick={() => count--}>-</button>
</div>

<style>
  .counter {
    display: flex;
    align-items: center;
    gap: var(--size-4-2);
  }

  button {
    background: var(--interactive-accent);
    color: var(--text-on-accent);
    border: none;
    border-radius: 4px;
    padding: var(--size-4-1) var(--size-4-2);
    cursor: pointer;
  }

  button:hover {
    background: var(--interactive-accent-hover);
  }
</style>
```

### Component with Effects

```svelte
<script lang="ts">
  interface Props {
    filePath: string;
  }

  let { filePath }: Props = $props();

  let content = $state('');
  let loading = $state(true);

  // Effects run when dependencies change
  $effect(() => {
    loading = true;
    // filePath is tracked automatically
    loadFile(filePath).then(text => {
      content = text;
      loading = false;
    });
  });

  async function loadFile(path: string): Promise<string> {
    // Implement file loading
    return '';
  }
</script>

{#if loading}
  <div class="loading">Loading...</div>
{:else}
  <pre>{content}</pre>
{/if}
```

### Passing App Context

Create a context module to share the Obsidian App instance:

```ts
// src/context.ts
import { getContext, setContext } from 'svelte';
import type { App } from 'obsidian';

const APP_CONTEXT_KEY = 'obsidian-app';

export function setAppContext(app: App) {
  setContext(APP_CONTEXT_KEY, app);
}

export function getApp(): App {
  return getContext(APP_CONTEXT_KEY);
}
```

```svelte
<!-- AppProvider.svelte -->
<script lang="ts">
  import type { App } from 'obsidian';
  import type { Snippet } from 'svelte';
  import { setAppContext } from './context';

  interface Props {
    app: App;
    children: Snippet;
  }

  let { app, children }: Props = $props();

  setAppContext(app);
</script>

{@render children()}
```

```svelte
<!-- FileList.svelte -->
<script lang="ts">
  import { getApp } from './context';

  const app = getApp();
  const files = $derived(app.vault.getMarkdownFiles());
</script>

<ul>
  {#each files as file}
    <li>{file.basename}</li>
  {/each}
</ul>
```

## Mounting in Views

### ItemView with Svelte

```ts
// src/view.ts
import { ItemView, WorkspaceLeaf } from 'obsidian';
import { mount, unmount } from 'svelte';
import MyComponent from './MyComponent.svelte';
import AppProvider from './AppProvider.svelte';

export const VIEW_TYPE = 'my-svelte-view';

export class MySvelteView extends ItemView {
  component: ReturnType<typeof MyComponent> | undefined;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE;
  }

  getDisplayText(): string {
    return 'My Svelte View';
  }

  getIcon(): string {
    return 'layout';
  }

  async onOpen(): Promise<void> {
    // Mount with App context
    this.component = mount(AppProvider, {
      target: this.contentEl,
      props: {
        app: this.app,
        // Svelte 5 uses snippets for children
        children: () => mount(MyComponent, {
          target: this.contentEl,
          props: { /* component props */ }
        })
      }
    });

    // Or simpler without context wrapper:
    this.component = mount(MyComponent, {
      target: this.contentEl,
      props: {
        app: this.app,
        initialData: 'Hello'
      }
    });
  }

  async onClose(): Promise<void> {
    if (this.component) {
      unmount(this.component);
    }
  }

  // Call component methods
  refresh(): void {
    if (this.component) {
      this.component.refresh?.();
    }
  }
}
```

### Modal with Svelte

```ts
import { App, Modal } from 'obsidian';
import { mount, unmount } from 'svelte';
import ModalContent from './ModalContent.svelte';

export class MySvelteModal extends Modal {
  component: ReturnType<typeof ModalContent> | undefined;
  private onSubmitCallback: (result: string) => void;

  constructor(app: App, onSubmit: (result: string) => void) {
    super(app);
    this.onSubmitCallback = onSubmit;
  }

  onOpen(): void {
    this.component = mount(ModalContent, {
      target: this.contentEl,
      props: {
        onSubmit: (result: string) => {
          this.onSubmitCallback(result);
          this.close();
        },
        onCancel: () => this.close()
      }
    });
  }

  onClose(): void {
    if (this.component) {
      unmount(this.component);
    }
    this.contentEl.empty();
  }
}
```

```svelte
<!-- ModalContent.svelte -->
<script lang="ts">
  interface Props {
    onSubmit: (value: string) => void;
    onCancel: () => void;
  }

  let { onSubmit, onCancel }: Props = $props();

  let inputValue = $state('');
</script>

<div class="modal-content">
  <h2>Enter Value</h2>
  <input
    type="text"
    bind:value={inputValue}
    placeholder="Type something..."
  />
  <div class="button-row">
    <button onclick={onCancel}>Cancel</button>
    <button class="mod-cta" onclick={() => onSubmit(inputValue)}>
      Submit
    </button>
  </div>
</div>

<style>
  .modal-content {
    display: flex;
    flex-direction: column;
    gap: var(--size-4-3);
  }

  .button-row {
    display: flex;
    justify-content: flex-end;
    gap: var(--size-4-2);
  }

  input {
    width: 100%;
    padding: var(--size-4-2);
  }
</style>
```

### Settings Tab with Svelte

```ts
import { App, PluginSettingTab } from 'obsidian';
import { mount, unmount } from 'svelte';
import SettingsPanel from './SettingsPanel.svelte';
import type MyPlugin from './main';

export class MySettingTab extends PluginSettingTab {
  plugin: MyPlugin;
  component: ReturnType<typeof SettingsPanel> | undefined;

  constructor(app: App, plugin: MyPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    this.containerEl.empty();

    this.component = mount(SettingsPanel, {
      target: this.containerEl,
      props: {
        settings: this.plugin.settings,
        onSave: async (newSettings) => {
          this.plugin.settings = newSettings;
          await this.plugin.saveSettings();
        }
      }
    });
  }

  hide(): void {
    if (this.component) {
      unmount(this.component);
    }
  }
}
```

## Reactive Patterns

### Reactive Stores

```ts
// src/stores.ts
import { writable, derived } from 'svelte/store';
import type { TFile } from 'obsidian';

// Writable store for selected file
export const selectedFile = writable<TFile | null>(null);

// Derived store for file content
export const fileContent = derived(
  selectedFile,
  ($file, set) => {
    if (!$file) {
      set('');
      return;
    }
    // Load content asynchronously
    app.vault.read($file).then(set);
  },
  ''
);
```

### Event Subscriptions

```svelte
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { App, EventRef } from 'obsidian';

  interface Props {
    app: App;
  }

  let { app }: Props = $props();

  let files = $state<string[]>([]);
  let eventRef: EventRef;

  onMount(() => {
    // Initial load
    files = app.vault.getMarkdownFiles().map(f => f.path);

    // Subscribe to changes
    eventRef = app.vault.on('create', (file) => {
      if (file.path.endsWith('.md')) {
        files = [...files, file.path];
      }
    });
  });

  onDestroy(() => {
    // Clean up subscription
    app.vault.offref(eventRef);
  });
</script>

<ul>
  {#each files as path}
    <li>{path}</li>
  {/each}
</ul>
```

## Styling Best Practices

### Use Obsidian CSS Variables

```svelte
<style>
  .container {
    /* Colors */
    background: var(--background-primary);
    color: var(--text-normal);
    border: 1px solid var(--background-modifier-border);
  }

  .muted {
    color: var(--text-muted);
  }

  .accent {
    color: var(--text-accent);
  }

  /* Buttons */
  button {
    background: var(--interactive-normal);
    color: var(--text-normal);
    border: none;
    border-radius: var(--radius-s);
    padding: var(--size-4-1) var(--size-4-2);
  }

  button:hover {
    background: var(--interactive-hover);
  }

  button.mod-cta {
    background: var(--interactive-accent);
    color: var(--text-on-accent);
  }

  /* Spacing */
  .padded {
    padding: var(--size-4-4);
  }

  .gap {
    gap: var(--size-4-2);
  }

  /* Typography */
  .mono {
    font-family: var(--font-monospace);
  }

  .small {
    font-size: var(--font-ui-small);
  }
</style>
```

### Prefix Custom Classes

```svelte
<style>
  /* Prefix with plugin name to avoid conflicts */
  .my-plugin-card {
    background: var(--background-secondary);
    border-radius: var(--radius-m);
    padding: var(--size-4-3);
  }

  .my-plugin-card__title {
    font-weight: 600;
    margin-bottom: var(--size-4-2);
  }

  .my-plugin-card__content {
    color: var(--text-muted);
  }
</style>
```

## Complete Example: File Browser Component

```svelte
<!-- FileBrowser.svelte -->
<script lang="ts">
  import type { App, TFile, TFolder, TAbstractFile } from 'obsidian';
  import { onMount } from 'svelte';

  interface Props {
    app: App;
    onFileSelect?: (file: TFile) => void;
  }

  let { app, onFileSelect }: Props = $props();

  let currentFolder = $state<TFolder>(app.vault.getRoot());
  let items = $derived(getItems(currentFolder));
  let breadcrumbs = $derived(getBreadcrumbs(currentFolder));

  function getItems(folder: TFolder): TAbstractFile[] {
    return folder.children.sort((a, b) => {
      // Folders first, then files
      const aIsFolder = a instanceof app.vault.adapter.constructor ? 0 : 1;
      const bIsFolder = b instanceof app.vault.adapter.constructor ? 0 : 1;
      if (aIsFolder !== bIsFolder) return aIsFolder - bIsFolder;
      return a.name.localeCompare(b.name);
    });
  }

  function getBreadcrumbs(folder: TFolder): TFolder[] {
    const crumbs: TFolder[] = [];
    let current: TFolder | null = folder;
    while (current) {
      crumbs.unshift(current);
      current = current.parent;
    }
    return crumbs;
  }

  function handleClick(item: TAbstractFile) {
    if (item instanceof TFolder) {
      currentFolder = item;
    } else if (item instanceof TFile) {
      onFileSelect?.(item);
    }
  }

  function navigateTo(folder: TFolder) {
    currentFolder = folder;
  }
</script>

<div class="file-browser">
  <nav class="breadcrumbs">
    {#each breadcrumbs as crumb, i}
      {#if i > 0}<span class="separator">/</span>{/if}
      <button class="crumb" onclick={() => navigateTo(crumb)}>
        {crumb.name || 'Root'}
      </button>
    {/each}
  </nav>

  <ul class="file-list">
    {#each items as item}
      <li>
        <button
          class="file-item"
          class:is-folder={item instanceof TFolder}
          onclick={() => handleClick(item)}
        >
          <span class="icon">
            {item instanceof TFolder ? '📁' : '📄'}
          </span>
          <span class="name">{item.name}</span>
        </button>
      </li>
    {/each}
  </ul>
</div>

<style>
  .file-browser {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .breadcrumbs {
    display: flex;
    align-items: center;
    padding: var(--size-4-2);
    background: var(--background-secondary);
    border-bottom: 1px solid var(--background-modifier-border);
  }

  .separator {
    margin: 0 var(--size-4-1);
    color: var(--text-faint);
  }

  .crumb {
    background: none;
    border: none;
    color: var(--text-accent);
    cursor: pointer;
    padding: var(--size-4-1);
  }

  .crumb:hover {
    text-decoration: underline;
  }

  .file-list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    flex: 1;
  }

  .file-item {
    display: flex;
    align-items: center;
    width: 100%;
    padding: var(--size-4-2);
    background: none;
    border: none;
    text-align: left;
    cursor: pointer;
    color: var(--text-normal);
  }

  .file-item:hover {
    background: var(--background-modifier-hover);
  }

  .file-item.is-folder {
    font-weight: 500;
  }

  .icon {
    margin-right: var(--size-4-2);
  }
</style>
```

## VS Code Setup

Install the official Svelte extension for syntax highlighting and IntelliSense:

```
Name: Svelte for VS Code
Id: svelte.svelte-vscode
```

## Troubleshooting

### Type Errors with $props

Ensure `verbatimModuleSyntax: true` in tsconfig.json.

### Styles Not Applied

Check that `compilerOptions: { css: 'injected' }` is set in esbuild config.

### Component Not Updating

- Verify you're using `$state` for reactive values
- Check that you're not mutating objects directly (create new references)

### Build Errors

Run `npm run svelte-check` to catch Svelte-specific issues.
