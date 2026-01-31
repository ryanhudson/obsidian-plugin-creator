# Obsidian Vault API

The Vault API provides safe, high-level access to files within an Obsidian vault.

## Basic File Operations

### List Files

```ts
// Get all markdown files
const markdownFiles = this.app.vault.getMarkdownFiles();

// Get all files (including non-markdown)
const allFiles = this.app.vault.getFiles();

// Get file by path
const file = this.app.vault.getAbstractFileByPath('folder/note.md');
```

### Read Files

**Two methods with different use cases:**

```ts
// cachedRead - For display purposes (faster, may be cached)
const content = await this.app.vault.cachedRead(file);

// read - For modify operations (always fresh from disk)
const content = await this.app.vault.read(file);
```

**When to use which:**
- `cachedRead()`: Display to user, read-only operations
- `read()`: When you'll modify and write back (prevents stale data)

### Write Files

```ts
// Create new file
await this.app.vault.create('path/to/file.md', 'content');

// Modify existing file (replace all content)
await this.app.vault.modify(file, 'new content');

// Process file (read-modify-write safely)
await this.app.vault.process(file, (data) => {
  return data.replace('old', 'new');
});
```

**Important**: Always prefer `process()` over `read()` + `modify()` to prevent data loss from race conditions.

### Async Modifications

When you need async operations between read and write:

```ts
// 1. Read cached content
const originalContent = await this.app.vault.cachedRead(file);

// 2. Perform async operations
const newData = await fetchFromAPI(originalContent);

// 3. Process with verification
await this.app.vault.process(file, (currentContent) => {
  if (currentContent !== originalContent) {
    // File changed since we read it!
    // Either abort, merge, or prompt user
    throw new Error('File was modified');
  }
  return newData;
});
```

### Delete Files

```ts
// Permanent delete (no recovery)
await this.app.vault.delete(file);

// Move to trash (recoverable)
await this.app.vault.trash(file, false);  // Vault .trash folder
await this.app.vault.trash(file, true);   // System trash
```

## File vs Folder Detection

```ts
import { TFile, TFolder, TAbstractFile } from 'obsidian';

const item = this.app.vault.getAbstractFileByPath('some/path');

if (item instanceof TFile) {
  console.log('It\'s a file!');
  console.log('Extension:', item.extension);
  console.log('Basename:', item.basename);
} else if (item instanceof TFolder) {
  console.log('It\'s a folder!');
  console.log('Children:', item.children);
}
```

## Folder Operations

```ts
// Create folder
await this.app.vault.createFolder('path/to/folder');

// Get folder
const folder = this.app.vault.getAbstractFileByPath('folder') as TFolder;

// List folder contents
if (folder instanceof TFolder) {
  for (const child of folder.children) {
    console.log(child.path);
  }
}
```

## File Metadata

```ts
// Get file stat
const file = this.app.vault.getAbstractFileByPath('note.md') as TFile;

console.log('Size:', file.stat.size);
console.log('Created:', file.stat.ctime);
console.log('Modified:', file.stat.mtime);
```

## Rename and Move

```ts
// Rename file
await this.app.vault.rename(file, 'new-name.md');

// Move file
await this.app.vault.rename(file, 'new/path/file.md');
```

## Vault Events

```ts
// File created
this.registerEvent(
  this.app.vault.on('create', (file) => {
    console.log('Created:', file.path);
  })
);

// File modified
this.registerEvent(
  this.app.vault.on('modify', (file) => {
    console.log('Modified:', file.path);
  })
);

// File deleted
this.registerEvent(
  this.app.vault.on('delete', (file) => {
    console.log('Deleted:', file.path);
  })
);

// File renamed/moved
this.registerEvent(
  this.app.vault.on('rename', (file, oldPath) => {
    console.log('Renamed from', oldPath, 'to', file.path);
  })
);
```

## Important: Vault Events at Startup

**Pitfall**: During vault initialization, `create` fires for every existing file.

```ts
// BAD - Will fire for all files at startup
this.registerEvent(
  this.app.vault.on('create', this.onFileCreate)
);

// GOOD - Wait for layout ready
this.app.workspace.onLayoutReady(() => {
  this.registerEvent(
    this.app.vault.on('create', this.onFileCreate)
  );
});

// OR - Check layout ready in handler
onFileCreate(file: TFile) {
  if (!this.app.workspace.layoutReady) {
    return;  // Still initializing, ignore
  }
  // Handle actual new file
}
```

## Adapter API (Advanced)

For files outside normal vault access (hidden folders, `.obsidian`):

```ts
const adapter = this.app.vault.adapter;

// Check if file exists
const exists = await adapter.exists('.obsidian/plugins.json');

// Read raw file
const content = await adapter.read('.obsidian/config');

// Write raw file
await adapter.write('.obsidian/myfile', 'content');

// List directory
const files = await adapter.list('');  // Root directory
```

## Best Practices

1. **Use Vault API**: Don't use Node.js `fs` directly - use Vault API for proper integration
2. **Prefer process()**: For read-modify-write operations
3. **Use cachedRead()**: When just displaying content
4. **Check file types**: Always verify `TFile` vs `TFolder` with `instanceof`
5. **Handle events carefully**: Be aware of startup behavior with vault events
6. **Respect user data**: Use `trash()` instead of `delete()` when reasonable
