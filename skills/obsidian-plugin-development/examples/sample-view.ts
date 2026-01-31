/**
 * Sample Custom View with State Persistence
 *
 * Demonstrates:
 * - ItemView implementation
 * - View registration and activation
 * - State persistence (getState/setState)
 * - View actions (header buttons)
 * - Dynamic content updates
 * - Proper cleanup
 */

import {
  ItemView,
  WorkspaceLeaf,
  Plugin,
  Menu,
  setIcon,
  debounce
} from 'obsidian';

// Unique view type identifier
export const VIEW_TYPE_EXAMPLE = 'example-custom-view';

// View state interface
interface ExampleViewState {
  filter: string;
  sortOrder: 'name' | 'date' | 'size';
  showHidden: boolean;
}

export class ExampleView extends ItemView {
  private state: ExampleViewState = {
    filter: '',
    sortOrder: 'name',
    showHidden: false
  };

  private contentContainer: HTMLElement;
  private filterInput: HTMLInputElement;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  // Required: Unique identifier for this view type
  getViewType(): string {
    return VIEW_TYPE_EXAMPLE;
  }

  // Required: Display name shown in tab
  getDisplayText(): string {
    return 'Example View';
  }

  // Optional: Icon for the tab (Lucide icon name)
  getIcon(): string {
    return 'layout-list';
  }

  // Called when view is opened
  async onOpen(): Promise<void> {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass('example-view-container');

    // Add view actions (header buttons)
    this.addAction('refresh-cw', 'Refresh', () => {
      this.refresh();
    });

    this.addAction('settings', 'View Settings', (evt) => {
      this.showSettingsMenu(evt);
    });

    // Build UI
    this.buildHeader(contentEl);
    this.contentContainer = contentEl.createDiv({ cls: 'example-view-content' });

    // Initial render
    await this.refresh();
  }

  // Called when view is closed
  async onClose(): Promise<void> {
    // Clean up any resources
    this.contentEl.empty();
  }

  // State persistence: Save state when Obsidian saves workspace
  getState(): ExampleViewState {
    return { ...this.state };
  }

  // State persistence: Restore state when view is reopened
  async setState(state: Partial<ExampleViewState>, result: any): Promise<void> {
    if (state) {
      this.state = {
        filter: state.filter ?? '',
        sortOrder: state.sortOrder ?? 'name',
        showHidden: state.showHidden ?? false
      };

      // Update UI to reflect restored state
      if (this.filterInput) {
        this.filterInput.value = this.state.filter;
      }

      await this.refresh();
    }
  }

  // Called when the view is resized
  onResize(): void {
    // Adjust layout for narrow/wide views
    const width = this.contentEl.clientWidth;
    this.contentEl.toggleClass('is-narrow', width < 400);
  }

  private buildHeader(container: HTMLElement): void {
    const header = container.createDiv({ cls: 'example-view-header' });

    // Filter input
    const searchContainer = header.createDiv({ cls: 'search-container' });
    setIcon(searchContainer.createSpan({ cls: 'search-icon' }), 'search');

    this.filterInput = searchContainer.createEl('input', {
      type: 'text',
      placeholder: 'Filter items...',
      cls: 'example-filter-input'
    });
    this.filterInput.value = this.state.filter;

    // Debounced filter handler
    const debouncedFilter = debounce((value: string) => {
      this.state.filter = value;
      this.refresh();
    }, 300, true);

    this.filterInput.addEventListener('input', (e) => {
      debouncedFilter((e.target as HTMLInputElement).value);
    });

    // Sort dropdown
    const sortContainer = header.createDiv({ cls: 'sort-container' });
    const sortButton = sortContainer.createEl('button', {
      cls: 'sort-button',
      attr: { 'aria-label': 'Sort options' }
    });
    setIcon(sortButton, 'arrow-up-down');
    sortButton.createSpan({ text: this.getSortLabel() });

    sortButton.addEventListener('click', (evt) => {
      this.showSortMenu(evt);
    });
  }

  private getSortLabel(): string {
    const labels: Record<string, string> = {
      name: 'Name',
      date: 'Date',
      size: 'Size'
    };
    return labels[this.state.sortOrder];
  }

  private showSortMenu(evt: MouseEvent): void {
    const menu = new Menu();

    const options: Array<{ value: 'name' | 'date' | 'size'; label: string }> = [
      { value: 'name', label: 'Sort by Name' },
      { value: 'date', label: 'Sort by Date' },
      { value: 'size', label: 'Sort by Size' }
    ];

    for (const option of options) {
      menu.addItem((item) =>
        item
          .setTitle(option.label)
          .setIcon(this.state.sortOrder === option.value ? 'check' : '')
          .onClick(() => {
            this.state.sortOrder = option.value;
            this.refresh();
          })
      );
    }

    menu.showAtMouseEvent(evt);
  }

  private showSettingsMenu(evt: MouseEvent): void {
    const menu = new Menu();

    menu.addItem((item) =>
      item
        .setTitle('Show hidden files')
        .setIcon(this.state.showHidden ? 'check' : '')
        .onClick(() => {
          this.state.showHidden = !this.state.showHidden;
          this.refresh();
        })
    );

    menu.addSeparator();

    menu.addItem((item) =>
      item
        .setTitle('Reset view')
        .setIcon('rotate-ccw')
        .onClick(() => {
          this.state = { filter: '', sortOrder: 'name', showHidden: false };
          this.filterInput.value = '';
          this.refresh();
        })
    );

    menu.showAtMouseEvent(evt);
  }

  async refresh(): Promise<void> {
    this.contentContainer.empty();

    // Get and filter files
    let files = this.app.vault.getMarkdownFiles();

    // Apply filter
    if (this.state.filter) {
      const filterLower = this.state.filter.toLowerCase();
      files = files.filter(f => f.basename.toLowerCase().includes(filterLower));
    }

    // Apply hidden filter
    if (!this.state.showHidden) {
      files = files.filter(f => !f.path.startsWith('.'));
    }

    // Apply sort
    files.sort((a, b) => {
      switch (this.state.sortOrder) {
        case 'date':
          return b.stat.mtime - a.stat.mtime;
        case 'size':
          return b.stat.size - a.stat.size;
        default:
          return a.basename.localeCompare(b.basename);
      }
    });

    // Render items
    if (files.length === 0) {
      this.contentContainer.createDiv({
        cls: 'example-empty-state',
        text: this.state.filter ? 'No matching files' : 'No files found'
      });
      return;
    }

    const list = this.contentContainer.createEl('ul', { cls: 'example-file-list' });

    for (const file of files) {
      const item = list.createEl('li', { cls: 'example-file-item' });

      const link = item.createEl('a', {
        cls: 'example-file-link',
        text: file.basename
      });

      link.addEventListener('click', (evt) => {
        evt.preventDefault();
        this.app.workspace.openLinkText(file.path, '');
      });

      item.createEl('span', {
        cls: 'example-file-meta',
        text: new Date(file.stat.mtime).toLocaleDateString()
      });
    }
  }
}

/**
 * Plugin registration example
 */
export default class ExampleViewPlugin extends Plugin {
  async onload() {
    // Register the view type
    this.registerView(VIEW_TYPE_EXAMPLE, (leaf) => new ExampleView(leaf));

    // Add ribbon icon to open view
    this.addRibbonIcon('layout-list', 'Open Example View', () => {
      this.activateView();
    });

    // Add command to open view
    this.addCommand({
      id: 'open-example-view',
      name: 'Open Example View',
      callback: () => this.activateView()
    });
  }

  async onunload() {
    // Detach all leaves of this view type
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_EXAMPLE);
  }

  async activateView(): Promise<void> {
    const { workspace } = this.app;

    // Check if view already exists
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_EXAMPLE)[0];

    if (!leaf) {
      // Create in right sidebar
      const rightLeaf = workspace.getRightLeaf(false);
      if (rightLeaf) {
        leaf = rightLeaf;
        await leaf.setViewState({
          type: VIEW_TYPE_EXAMPLE,
          active: true
        });
      }
    }

    // Reveal and focus
    if (leaf) {
      workspace.revealLeaf(leaf);
    }
  }
}
