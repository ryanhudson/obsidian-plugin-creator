# Framework Integration (React & Svelte)

Use modern frameworks in Obsidian plugins for complex UIs.

## When to Use Frameworks

**Use a framework when:**
- Complex state management needed
- Reusing existing React/Svelte components
- Building complex interactive UIs
- Team familiarity with framework

**Skip frameworks when:**
- Simple UI (few elements)
- No complex state
- Performance critical (raw DOM is faster)

---

## React Integration

### 1. Setup

```bash
# Install React
npm install react react-dom

# Install types
npm install --save-dev @types/react @types/react-dom
```

### 2. Configure TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react-jsx"
  }
}
```

### 3. Create Component

```tsx
// ReactView.tsx
export const ReactView = () => {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h4>Hello, React!</h4>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  );
};
```

### 4. Mount in View

```tsx
import { StrictMode } from 'react';
import { ItemView, WorkspaceLeaf } from 'obsidian';
import { Root, createRoot } from 'react-dom/client';
import { ReactView } from './ReactView';

export class MyView extends ItemView {
  root: Root | null = null;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType() {
    return 'my-view';
  }

  getDisplayText() {
    return 'My View';
  }

  async onOpen() {
    this.root = createRoot(this.contentEl);
    this.root.render(
      <StrictMode>
        <ReactView />
      </StrictMode>
    );
  }

  async onClose() {
    this.root?.unmount();
  }
}
```

### 5. Access Obsidian App in React

Create an App context:

```tsx
// context.ts
import { createContext } from 'react';
import { App } from 'obsidian';

export const AppContext = createContext<App | undefined>(undefined);
```

```tsx
// hooks.ts
import { useContext } from 'react';
import { AppContext } from './context';

export const useApp = (): App | undefined => {
  return useContext(AppContext);
};
```

```tsx
// In view.tsx - wrap with provider
async onOpen() {
  this.root = createRoot(this.contentEl);
  this.root.render(
    <AppContext.Provider value={this.app}>
      <ReactView />
    </AppContext.Provider>
  );
}
```

```tsx
// In component - use the hook
import { useApp } from './hooks';

export const ReactView = () => {
  const app = useApp();

  return <h4>Vault: {app?.vault.getName()}</h4>;
};
```

---

## Svelte Integration (Quick Start)

> **For comprehensive Svelte 5 guidance** including runes (`$state`, `$derived`, `$props`), context patterns, and complete examples, see **`svelte.md`**.

### Setup

```bash
npm install --save-dev svelte svelte-preprocess esbuild-svelte svelte-check
```

### Basic Mount (Svelte 5)

```ts
import { ItemView, WorkspaceLeaf } from 'obsidian';
import { mount, unmount } from 'svelte';
import MyComponent from './MyComponent.svelte';

export class MyView extends ItemView {
  component: ReturnType<typeof MyComponent> | undefined;

  getViewType() { return 'my-view'; }
  getDisplayText() { return 'My View'; }

  async onOpen() {
    this.component = mount(MyComponent, {
      target: this.contentEl,
      props: { name: 'World' }
    });
  }

  async onClose() {
    if (this.component) unmount(this.component);
  }
}
```

### Component (Svelte 5 Runes)

```svelte
<script lang="ts">
  interface Props { name: string; }
  let { name }: Props = $props();
  let count = $state(0);
</script>

<h4>Hello, {name}!</h4>
<button onclick={() => count++}>Count: {count}</button>
```

See **`svelte.md`** for esbuild configuration, App context, stores, and advanced patterns.

---

## Mounting in Other Elements

Mount components anywhere, not just views:

### Status Bar Item

```tsx
// React
const statusBarItem = this.addStatusBarItem();
const root = createRoot(statusBarItem);
root.render(<StatusComponent />);

// Cleanup in onunload
this.register(() => root.unmount());
```

### Modal

```tsx
class MyModal extends Modal {
  root: Root | null = null;

  onOpen() {
    this.root = createRoot(this.contentEl);
    this.root.render(<ModalContent onClose={() => this.close()} />);
  }

  onClose() {
    this.root?.unmount();
  }
}
```

---

## Best Practices

1. **Always unmount**: Call `unmount()` (React) or `$destroy()` (Svelte) in `onClose()`
2. **Context for App**: Use React context or Svelte stores for App access
3. **CSS Variables**: Use Obsidian's CSS variables for consistent theming
4. **Keep components pure**: Don't call Obsidian APIs directly in render
5. **Handle cleanup**: Use `useEffect` cleanup or Svelte `onDestroy`

## CSS Variables

Use Obsidian's theme variables:

```css
.my-component {
  background: var(--background-primary);
  color: var(--text-normal);
  border: 1px solid var(--background-modifier-border);
}

.my-button {
  background: var(--interactive-accent);
  color: var(--text-on-accent);
}

.my-muted {
  color: var(--text-muted);
}
```
