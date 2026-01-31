# Publishing Obsidian Plugins

Guide for submitting plugins to the Obsidian community plugin directory.

## Prerequisites

Before submitting:

1. **GitHub account** - Required for hosting and submission
2. **README.md** - Describes plugin purpose and usage
3. **LICENSE** - Determines usage rights (MIT recommended)
4. **manifest.json** - Valid plugin manifest

## Required Files for Release

Attach these to GitHub release:

- `main.js` - Bundled plugin code
- `manifest.json` - Plugin manifest
- `styles.css` - (optional) Plugin styles

## Version Requirements

- Follow Semantic Versioning: `MAJOR.MINOR.PATCH` (e.g., `1.0.0`)
- Version in manifest.json must match GitHub release tag
- Do NOT use 'v' prefix in tags (use `1.0.0`, not `v1.0.0`)

## Submission Process

### Step 1: Create GitHub Release

1. Update `version` in `manifest.json`
2. Create GitHub release with matching tag
3. Upload `main.js`, `manifest.json`, and optionally `styles.css`

### Step 2: Submit to Community Plugins

1. Edit [community-plugins.json](https://github.com/obsidianmd/obsidian-releases/edit/master/community-plugins.json)
2. Add entry at end of JSON array:

```json
{
  "id": "your-plugin-id",
  "name": "Your Plugin Name",
  "author": "Your Name",
  "description": "Brief description of your plugin.",
  "repo": "your-username/your-repo-name"
}
```

**Requirements:**
- `id` must be unique (check existing plugins)
- `id` cannot contain "obsidian"
- `repo` is GitHub path: `username/repo-name`
- Add comma after previous entry's closing brace

### Step 3: Create Pull Request

1. Commit changes with "Add plugin: [Plugin Name]"
2. Create pull request
3. Fill in PR template checklist
4. Wait for bot validation

### Step 4: Address Review

- **Ready for review** label = passed validation
- **Validation failed** label = fix listed issues
- Address reviewer comments, update release
- Don't open new PR, update existing one

## Manifest Requirements

```json
{
  "id": "plugin-id",
  "name": "Plugin Name",
  "version": "1.0.0",
  "minAppVersion": "1.0.0",
  "description": "Brief description",
  "author": "Author Name",
  "authorUrl": "https://example.com",
  "isDesktopOnly": false
}
```

**Critical rules:**
- Never change `id` after initial release
- Keep `minAppVersion` accurate when using newer APIs
- Set `isDesktopOnly: true` if using desktop-only APIs

## After Publishing

Announce your plugin:
- [Share & showcase](https://forum.obsidian.md/c/share-showcase/9) forum
- `#updates` channel on Discord (requires developer role)

## Updating Published Plugins

After initial publication:
1. Update version in `manifest.json`
2. Update `versions.json` to map version to minAppVersion
3. Create new GitHub release
4. Users automatically see updates in Obsidian

## versions.json Format

Maps plugin versions to minimum Obsidian versions:

```json
{
  "1.0.0": "1.0.0",
  "1.1.0": "1.2.0",
  "2.0.0": "1.5.0"
}
```

## Developer Policies Summary

- Default to local/offline operation
- No hidden telemetry - require opt-in
- Never execute remote code
- Minimize scope - only access necessary vault data
- Disclose external services
- Respect user privacy
- No deceptive patterns or ads
- Clean up listeners on unload

## GitHub Actions for Releases

Automate releases with GitHub Actions. See the sample plugin's `.github/workflows/` for examples.

Basic workflow triggers on tag push, builds plugin, and creates release with artifacts.
