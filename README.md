# Obsidian Plugin Creator

A Claude Code plugin for creating Obsidian plugins with full workflow support.

## Features

- **Skill**: Comprehensive Obsidian plugin development knowledge (API, patterns, best practices)
- **Command**: `/create-obsidian-plugin` - Scaffold new plugins from template
- **Agent**: `obsidian-plugin-creator` - Full workflow orchestration

## Usage

### Creating a New Plugin

Ask Claude to create an Obsidian plugin:

```
Create an obsidian plugin that adds a command to insert the current date
```

Or use the command directly:

```
/create-obsidian-plugin
```

### Getting Help

The skill activates automatically when you're working on Obsidian plugin development, providing:

- Obsidian API guidance
- TypeScript patterns and best practices
- UI component examples (modals, views, settings)
- Editor extension patterns
- Publishing workflow

## Components

### Skill: obsidian-plugin-development

Provides comprehensive knowledge about:
- Plugin architecture and lifecycle
- Commands, ribbons, and hotkeys
- Views, modals, and settings tabs
- Editor extensions and CodeMirror
- Events and file handling
- Mobile compatibility
- Publishing to community plugins

### Command: create-obsidian-plugin

Scaffolds a new Obsidian plugin with:
- TypeScript configuration
- esbuild bundler setup
- manifest.json and package.json
- Sample main.ts with examples
- Development workflow scripts

### Agent: obsidian-plugin-creator

Orchestrates the full plugin development workflow:
1. Understand plugin requirements
2. Design plugin architecture
3. Scaffold project structure
4. Implement features
5. Guide testing
6. Assist with publishing

## Reference Materials

This plugin includes curated documentation from:
- [Obsidian Developer Docs](https://docs.obsidian.md)
- [Obsidian Sample Plugin](https://github.com/obsidianmd/obsidian-sample-plugin)

## Installation

Copy this plugin to your Claude Code plugins directory or use:

```bash
claude --plugin-dir /path/to/obsidian-plugin-creator
```
