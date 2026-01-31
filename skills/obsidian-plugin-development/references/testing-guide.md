# Testing Guide for Obsidian Plugins

Complete guide to testing, debugging, and validating Obsidian plugins.

## Development Testing Setup

### 1. Create a Test Vault

Never develop in your main vault. Create a dedicated test vault:

```bash
mkdir ~/ObsidianTestVault
cd ~/ObsidianTestVault
mkdir -p .obsidian/plugins/my-plugin
```

### 2. Link or Copy Plugin

**Option A: Symbolic Link (Recommended)**

```bash
# macOS/Linux
ln -s /path/to/your/plugin ~/ObsidianTestVault/.obsidian/plugins/my-plugin

# Windows (PowerShell as Admin)
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\ObsidianTestVault\.obsidian\plugins\my-plugin" -Target "C:\path\to\plugin"
```

**Option B: Copy Build Artifacts**

```bash
cp main.js manifest.json styles.css ~/ObsidianTestVault/.obsidian/plugins/my-plugin/
```

### 3. Enable Hot Reload

Install the [Hot-Reload plugin](https://github.com/pjeby/hot-reload) in your test vault. It automatically reloads your plugin when files change.

## Testing Workflow

### Basic Testing Cycle

1. **Build**: `npm run dev` (watch mode)
2. **Reload**: Ctrl/Cmd+R or use hot-reload
3. **Test**: Exercise your plugin's features
4. **Check**: Open DevTools for errors
5. **Fix**: Update code, repeat

### Essential Test Cases

```
□ Plugin loads without errors
□ Plugin unloads cleanly
□ Commands appear in command palette
□ Settings save and persist
□ Settings restore after restart
□ Ribbon icons appear and function
□ Views open in correct locations
□ Views persist across restarts
□ Events fire correctly
□ Cleanup happens on unload
□ No console errors in normal use
□ Works with empty vault
□ Works with large vault (1000+ files)
```

## Using DevTools

### Opening DevTools

| Platform | Shortcut |
|----------|----------|
| Windows/Linux | Ctrl+Shift+I |
| macOS | Cmd+Option+I |

### Console Tab

Monitor for errors and log messages:

```ts
// Add strategic logging during development
console.log('Plugin loaded');
console.log('Settings:', this.settings);
console.log('Processing file:', file.path);

// Use console.group for complex data
console.group('View State');
console.log('Filter:', this.state.filter);
console.log('Sort:', this.state.sortOrder);
console.groupEnd();
```

### Elements Tab

- Inspect your plugin's DOM elements
- Test CSS changes live
- Verify class names applied correctly
- Check computed styles

### Network Tab

Monitor API calls (if your plugin uses external services):
- Verify requests are made correctly
- Check response data
- Monitor for failed requests

### Sources Tab

Debug with breakpoints:
- Set breakpoints in your code
- Step through execution
- Inspect variables at runtime

## Debugging Techniques

### Strategic Logging

```ts
// Development-only logging
const DEBUG = true;

function debug(...args: any[]) {
  if (DEBUG) {
    console.log('[MyPlugin]', ...args);
  }
}

// Usage
debug('Processing', files.length, 'files');
```

### Error Boundaries

```ts
// Wrap risky operations
async safeOperation() {
  try {
    await this.riskyOperation();
  } catch (error) {
    console.error('Operation failed:', error);
    new Notice('Operation failed. Check console for details.');
  }
}
```

### State Inspection

```ts
// Add command to inspect state (development only)
if (DEBUG) {
  this.addCommand({
    id: 'debug-dump-state',
    name: 'Debug: Dump State',
    callback: () => {
      console.log('Current state:', {
        settings: this.settings,
        views: this.app.workspace.getLeavesOfType(VIEW_TYPE),
        // ... other state
      });
    }
  });
}
```

### Performance Profiling

```ts
// Measure operation time
console.time('heavy-operation');
await this.heavyOperation();
console.timeEnd('heavy-operation');

// Profile in DevTools
// Performance tab > Record > Perform action > Stop
```

## Testing Edge Cases

### Empty State

Test with:
- Empty vault
- No markdown files
- No settings saved
- First-time installation

### Large Data Sets

Test with:
- 1000+ files
- Very long files (10000+ lines)
- Deeply nested folders
- Files with unusual characters

### Rapid Actions

Test with:
- Fast repeated commands
- Quick navigation between files
- Multiple view opens/closes
- Rapid setting changes

### Error Conditions

Test with:
- Invalid settings
- Missing files
- Network failures (if applicable)
- Corrupted data

## Mobile Testing

### Setup

1. **Sync vault** to mobile device (iCloud, Obsidian Sync, etc.)
2. **Install plugin** via sync or manual copy
3. **Enable plugin** on mobile

### Mobile-Specific Considerations

```ts
// Check for mobile
import { Platform } from 'obsidian';

if (Platform.isMobile) {
  // Mobile-specific behavior
}

if (Platform.isDesktop) {
  // Desktop-only features
}

// Example: Disable status bar on mobile
if (Platform.isDesktop) {
  this.addStatusBarItem().setText('Status');
}
```

### Testing Checklist (Mobile)

```
□ Plugin enables without crash
□ Touch targets are large enough (44px minimum)
□ UI fits on small screens
□ Commands work from command palette
□ No desktop-only API usage crashes
□ Memory usage is reasonable
□ Performance is acceptable
□ Keyboard shows/hides correctly for inputs
```

### Common Mobile Issues

| Issue | Solution |
|-------|----------|
| Status bar items | Guard with `Platform.isDesktop` |
| Node.js APIs | Not available on mobile |
| File system paths | Use vault methods, not direct paths |
| Small touch targets | Increase button/link sizes |
| Keyboard overlap | Scroll inputs into view |

## Automated Testing

### Unit Tests with Jest

```bash
npm install --save-dev jest @types/jest ts-jest
```

```json
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'js'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^obsidian$': '<rootDir>/tests/__mocks__/obsidian.ts'
  }
};
```

```ts
// tests/__mocks__/obsidian.ts
export class Plugin {
  app = {};
  loadData = jest.fn();
  saveData = jest.fn();
}

export class Notice {
  constructor(message: string) {}
}

// ... mock other Obsidian APIs as needed
```

```ts
// tests/settings.test.ts
import { parseSettings, validateSettings } from '../src/settings';

describe('Settings', () => {
  test('parseSettings handles empty data', () => {
    const result = parseSettings(null);
    expect(result).toEqual(DEFAULT_SETTINGS);
  });

  test('validateSettings rejects invalid values', () => {
    expect(validateSettings({ timeout: -1 })).toBe(false);
  });
});
```

### Integration Testing

For more complex testing, consider:
- [Obsidian End-to-End Testing](https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts) patterns
- Headless Chromium for UI testing
- Manual test scripts with documented steps

## Pre-Release Checklist

### Functionality

```
□ All features work as documented
□ Settings save and restore correctly
□ No console errors in normal use
□ Graceful error handling
□ Clean unload (no orphaned elements/listeners)
```

### Performance

```
□ Plugin loads quickly (< 100ms for onload)
□ No blocking operations on startup
□ Debounced/throttled event handlers
□ Viewport-aware rendering (if applicable)
□ Memory usage is stable over time
```

### Compatibility

```
□ Works on latest Obsidian version
□ Works on minimum supported version
□ Works on Windows, macOS, Linux
□ Works on mobile (or isDesktopOnly: true)
□ Works with popular themes
□ No conflicts with core features
```

### Code Quality

```
□ TypeScript strict mode passes
□ No `any` types (except necessary)
□ Consistent code style
□ README is complete and accurate
□ Changelog updated
□ Version bumped in manifest.json
```

### Security

```
□ No remote code execution
□ No unnecessary network requests
□ Sensitive data handled properly
□ No excessive permissions
□ API keys use SecretStorage
```

## Measuring Startup Time

Obsidian provides built-in profiling:

**Settings → General → Advanced → Stopwatch icon**

This shows:
- Total startup time
- Per-plugin load time
- Identify slow plugins

### Optimization Tips

```ts
// Defer heavy work
async onload() {
  // Quick registrations only
  this.addCommand({ ... });

  // Defer heavy initialization
  this.app.workspace.onLayoutReady(() => {
    this.initializeHeavyFeatures();
  });
}

// Use cachedRead for display
const content = await this.app.vault.cachedRead(file);

// Debounce frequent operations
this.registerEvent(
  this.app.vault.on('modify', debounce(
    () => this.handleModify(),
    300,
    true
  ))
);
```

## Common Issues and Solutions

### "Plugin failed to load"

1. Check console for errors
2. Verify manifest.json is valid JSON
3. Ensure main.js exists
4. Check minAppVersion compatibility

### "Command not appearing"

1. Verify command is registered in onload
2. Check command ID is unique
3. Ensure plugin is enabled
4. Check checkCallback returns true

### "Settings not saving"

1. Verify saveData is awaited
2. Check data is serializable (no functions/circular refs)
3. Ensure loadData is called before accessing settings

### "View not persisting"

1. Verify view type is registered
2. Check getState/setState implementation
3. Ensure view factory returns correct instance

### "Memory leak"

1. Use registerEvent, not addEventListener
2. Clean up in onunload
3. Remove DOM event listeners
4. Clear intervals/timeouts

## Debugging Resources

- **DevTools Documentation**: [Chrome DevTools](https://developer.chrome.com/docs/devtools/)
- **Obsidian Forum**: [forum.obsidian.md](https://forum.obsidian.md/)
- **Discord**: #plugin-dev channel
- **GitHub Issues**: Check existing plugin issues for patterns
