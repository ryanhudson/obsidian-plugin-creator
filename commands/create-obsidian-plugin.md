---
description: Scaffold a new Obsidian plugin project with TypeScript and esbuild
argument-hint: [plugin-name] [description]
allowed-tools: Read, Write, Bash(mkdir:*, npm:*, git:*)
---

# Create Obsidian Plugin

Scaffold a new Obsidian community plugin project.

## Arguments

- `$1` - Plugin name (kebab-case, e.g., `my-cool-plugin`)
- `$2+` - Plugin description (optional)

## Workflow

### Step 1: Gather Information

If arguments not provided, ask for:
1. Plugin name (will be used as folder name and plugin ID)
2. Plugin display name
3. Brief description
4. Author name

### Step 2: Create Project Structure

Create the plugin directory with this structure:

```
$1/
├── src/
│   ├── main.ts          # Plugin entry point
│   └── settings.ts      # Settings interface and tab
├── manifest.json        # Plugin manifest
├── package.json         # npm configuration
├── tsconfig.json        # TypeScript configuration
├── esbuild.config.mjs   # Build configuration
├── .gitignore           # Git ignore rules
└── README.md            # Plugin documentation
```

### Step 3: Generate Files

**manifest.json:**
```json
{
  "id": "[plugin-name]",
  "name": "[Display Name]",
  "version": "0.0.1",
  "minAppVersion": "1.0.0",
  "description": "[description]",
  "author": "[author]",
  "isDesktopOnly": false
}
```

**package.json:**
```json
{
  "name": "[plugin-name]",
  "version": "0.0.1",
  "description": "[description]",
  "main": "main.js",
  "scripts": {
    "dev": "node esbuild.config.mjs",
    "build": "node esbuild.config.mjs production"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "esbuild": "^0.20.0",
    "obsidian": "latest",
    "typescript": "^5.0.0"
  }
}
```

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "inlineSourceMap": true,
    "inlineSources": true,
    "module": "ESNext",
    "target": "ES6",
    "allowJs": true,
    "noImplicitAny": true,
    "moduleResolution": "node",
    "importHelpers": true,
    "isolatedModules": true,
    "strictNullChecks": true,
    "lib": ["DOM", "ES5", "ES6", "ES7"]
  },
  "include": ["src/**/*.ts"]
}
```

**esbuild.config.mjs:**
```javascript
import esbuild from "esbuild";
import process from "process";

const prod = process.argv[2] === "production";

const context = await esbuild.context({
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: ["obsidian"],
  format: "cjs",
  target: "es2018",
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  outfile: "main.js",
});

if (prod) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
```

**src/main.ts:** Generate a minimal main.ts with:
- Plugin class extending Plugin
- Settings loading/saving
- One sample command
- Settings tab registration

**src/settings.ts:** Generate settings interface with:
- Settings interface definition
- Default settings
- PluginSettingTab implementation

**.gitignore:**
```
node_modules/
main.js
*.js.map
```

**README.md:** Generate with:
- Plugin name and description
- Features list (placeholder)
- Installation instructions
- Usage instructions

### Step 4: Initialize

After creating files:
1. Initialize git repository: `git init`
2. Install dependencies: `npm install`
3. Show next steps to user

### Step 5: Provide Guidance

After scaffolding, explain:
1. How to develop: `npm run dev` for watch mode
2. How to test: Copy to vault's `.obsidian/plugins/[plugin-name]/`
3. How to build: `npm run build` for production
4. Link to obsidian-plugin-development skill for API guidance

Use the obsidian-plugin-development skill for detailed API patterns and best practices.
