# Performance Optimization for Obsidian Plugins

Plugins impact Obsidian's startup time. Follow these guidelines to keep plugins fast.

## Measuring Startup Time

**Settings → General → Advanced → Stopwatch icon**

This shows how long Obsidian takes to load, including all plugins.

## Key Principles

### 1. Minimize `onload()` Work

`onload()` runs before users can interact with Obsidian. Keep it minimal.

**DO in onload():**
- Register commands, views, events
- Load settings
- Register markdown processors

**DON'T in onload():**
- Fetch data from APIs
- Process large amounts of data
- Initialize complex UIs
- Scan the vault

### 2. Use Production Builds

Always ship minified production builds:

```js
// esbuild.config.mjs
const prod = process.argv[2] === 'production';

await esbuild.build({
  // ...
  minify: prod,
  sourcemap: prod ? false : 'inline',
});
```

### 3. Defer Heavy Work with `onLayoutReady`

```ts
async onload() {
  // Quick registrations only
  this.addCommand({ ... });
  this.addSettingTab(...);

  // Defer heavy initialization
  this.app.workspace.onLayoutReady(() => {
    this.initializeHeavyFeatures();
  });
}

async initializeHeavyFeatures() {
  // Process vault files
  // Initialize complex state
  // Start background tasks
}
```

## Common Pitfalls

### Pitfall: Vault Events at Startup

**Problem**: `vault.on('create')` fires for every file during initialization.

```ts
// BAD - Runs for every existing file at startup!
this.registerEvent(
  this.app.vault.on('create', (file) => {
    this.processNewFile(file);  // Called thousands of times
  })
);
```

**Solution A**: Check `layoutReady` in handler

```ts
this.registerEvent(
  this.app.vault.on('create', (file) => {
    if (!this.app.workspace.layoutReady) {
      return;  // Skip during initialization
    }
    this.processNewFile(file);
  })
);
```

**Solution B**: Register after layout ready

```ts
this.app.workspace.onLayoutReady(() => {
  this.registerEvent(
    this.app.vault.on('create', this.processNewFile.bind(this))
  );
});
```

### Pitfall: Heavy View Constructors

Views are created during workspace restoration. Heavy constructors slow startup.

```ts
// BAD
class MyView extends ItemView {
  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
    this.processAllFiles();  // Expensive!
  }
}

// GOOD
class MyView extends ItemView {
  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  async onOpen() {
    // Defer heavy work to when view actually opens
    this.processAllFiles();
  }
}
```

### Pitfall: Synchronous File Reading

```ts
// BAD - Blocks during load
onload() {
  const files = this.app.vault.getMarkdownFiles();
  for (const file of files) {
    const content = await this.app.vault.read(file);
    // Process...
  }
}

// GOOD - Defer and batch
async initializeInBackground() {
  const files = this.app.vault.getMarkdownFiles();
  // Process in chunks or use web workers
  for (let i = 0; i < files.length; i += 100) {
    const batch = files.slice(i, i + 100);
    await this.processBatch(batch);
    // Allow UI to update between batches
    await sleep(0);
  }
}
```

## Deferred Views (v1.7.2+)

Obsidian can defer view loading until the view is visible:

```ts
class MyView extends ItemView {
  // Override for deferred loading
  getViewType() {
    return 'my-view';
  }
}

// When accessing views, they may be deferred (not loaded yet)
const leaves = this.app.workspace.getLeavesOfType('my-view');
for (const leaf of leaves) {
  // MUST reveal first for deferred views
  this.app.workspace.revealLeaf(leaf);

  // THEN check instance
  if (leaf.view instanceof MyView) {
    // Safe to access
  }
}
```

## Runtime Performance

### Debounce Frequent Operations

```ts
import { debounce } from 'obsidian';

// Debounce vault changes
this.registerEvent(
  this.app.vault.on('modify', debounce(
    (file) => this.processFile(file),
    500,  // Wait 500ms after last change
    true
  ))
);
```

### Throttle Scroll Handlers

```ts
let lastRun = 0;
const throttleMs = 100;

element.addEventListener('scroll', () => {
  const now = Date.now();
  if (now - lastRun >= throttleMs) {
    lastRun = now;
    this.updateVisibleItems();
  }
});
```

### Use `cachedRead()` for Display

```ts
// For display - faster, uses cache
const content = await this.app.vault.cachedRead(file);

// For modifications - always fresh
const content = await this.app.vault.read(file);
```

### Viewport-Aware Rendering

In editor extensions, only process visible content:

```ts
for (const { from, to } of view.visibleRanges) {
  syntaxTree(view.state).iterate({
    from,
    to,  // Only visible range
    enter(node) { /* ... */ }
  });
}
```

## Memory Management

### Clean Up in `onunload()`

```ts
onunload() {
  // Clear any caches
  this.cache.clear();

  // Remove global listeners (if not registered)
  window.removeEventListener('resize', this.resizeHandler);

  // Note: registerEvent/registerInterval are automatic
}
```

### Avoid Memory Leaks

```ts
// BAD - Reference to plugin prevents garbage collection
element.addEventListener('click', () => {
  this.doSomething();  // `this` holds plugin reference
});

// GOOD - Use registerDomEvent for automatic cleanup
this.registerDomEvent(element, 'click', () => {
  this.doSomething();
});
```

## Performance Checklist

- [ ] `onload()` only has registrations
- [ ] Heavy work deferred to `onLayoutReady`
- [ ] Vault events check `layoutReady`
- [ ] View constructors are lightweight
- [ ] Using production/minified builds
- [ ] Large file processing is batched
- [ ] Frequent operations are debounced/throttled
- [ ] Using `cachedRead()` where appropriate
- [ ] Editor extensions are viewport-aware
- [ ] No memory leaks (proper cleanup)
