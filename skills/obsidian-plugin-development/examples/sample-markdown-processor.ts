/**
 * Sample Markdown Processors
 *
 * Demonstrates:
 * - Markdown post processors (transform rendered HTML)
 * - Code block processors (custom code fence rendering)
 * - Registration and cleanup
 * - Async processing
 * - Context access (sourcePath, frontmatter)
 */

import {
  Plugin,
  MarkdownPostProcessor,
  MarkdownPostProcessorContext,
  MarkdownRenderChild,
  setIcon
} from 'obsidian';

// ============================================
// Example 1: Basic Post Processor
// Transforms rendered elements
// ============================================

/**
 * Post processor that adds copy buttons to code blocks
 */
function createCopyButtonProcessor(plugin: Plugin): MarkdownPostProcessor {
  return (el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    // Find all code blocks
    const codeBlocks = el.querySelectorAll('pre > code');

    codeBlocks.forEach((codeBlock) => {
      const pre = codeBlock.parentElement;
      if (!pre) return;

      // Skip if already has button
      if (pre.querySelector('.copy-code-button')) return;

      // Add copy button
      const button = pre.createEl('button', {
        cls: 'copy-code-button',
        attr: { 'aria-label': 'Copy code' }
      });
      setIcon(button, 'copy');

      button.addEventListener('click', async () => {
        const code = codeBlock.textContent || '';
        await navigator.clipboard.writeText(code);

        // Show feedback
        setIcon(button, 'check');
        setTimeout(() => setIcon(button, 'copy'), 2000);
      });
    });
  };
}

// ============================================
// Example 2: Transform Specific Elements
// ============================================

/**
 * Post processor that converts ==highlights== to styled spans
 * (In case the theme doesn't style <mark> elements)
 */
function createHighlightProcessor(): MarkdownPostProcessor {
  return (el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    const marks = el.querySelectorAll('mark');

    marks.forEach((mark) => {
      mark.addClass('custom-highlight');
    });
  };
}

/**
 * Post processor that adds external link indicators
 */
function createExternalLinkProcessor(): MarkdownPostProcessor {
  return (el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    const links = el.querySelectorAll('a.external-link');

    links.forEach((link) => {
      // Add icon after link text
      const icon = document.createElement('span');
      icon.className = 'external-link-icon';
      setIcon(icon, 'external-link');
      link.appendChild(icon);
    });
  };
}

// ============================================
// Example 3: Code Block Processor
// Custom rendering for specific languages
// ============================================

/**
 * Render "chart" code blocks as simple bar charts
 *
 * Usage in markdown:
 * ```chart
 * Apple: 50
 * Banana: 30
 * Cherry: 80
 * ```
 */
function registerChartProcessor(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor(
    'chart',
    (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
      // Parse data
      const lines = source.trim().split('\n');
      const data: Array<{ label: string; value: number }> = [];

      for (const line of lines) {
        const match = line.match(/^(.+):\s*(\d+)/);
        if (match) {
          data.push({
            label: match[1].trim(),
            value: parseInt(match[2], 10)
          });
        }
      }

      if (data.length === 0) {
        el.createEl('p', { text: 'Invalid chart data', cls: 'chart-error' });
        return;
      }

      // Find max for scaling
      const maxValue = Math.max(...data.map(d => d.value));

      // Build chart
      const container = el.createDiv({ cls: 'simple-chart' });

      for (const item of data) {
        const row = container.createDiv({ cls: 'chart-row' });

        row.createSpan({ text: item.label, cls: 'chart-label' });

        const barContainer = row.createDiv({ cls: 'chart-bar-container' });
        const bar = barContainer.createDiv({ cls: 'chart-bar' });
        bar.style.width = `${(item.value / maxValue) * 100}%`;

        row.createSpan({ text: String(item.value), cls: 'chart-value' });
      }
    }
  );
}

// ============================================
// Example 4: Async Code Block Processor
// Fetches external data
// ============================================

/**
 * Render "quote" code blocks by fetching from an API
 *
 * Usage:
 * ```quote
 * random
 * ```
 */
function registerQuoteProcessor(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor(
    'quote',
    async (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
      // Show loading state
      const loadingEl = el.createDiv({ cls: 'quote-loading', text: 'Loading...' });

      try {
        // Simulate API call (replace with actual API)
        await sleep(500);
        const quote = {
          text: 'The only way to do great work is to love what you do.',
          author: 'Steve Jobs'
        };

        // Remove loading, show quote
        loadingEl.remove();

        const quoteEl = el.createEl('blockquote', { cls: 'fetched-quote' });
        quoteEl.createEl('p', { text: `"${quote.text}"` });
        quoteEl.createEl('cite', { text: `— ${quote.author}` });
      } catch (error) {
        loadingEl.setText('Failed to load quote');
        loadingEl.addClass('quote-error');
      }
    }
  );
}

// Helper function
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// Example 5: MarkdownRenderChild for Cleanup
// Use when processor creates resources that need cleanup
// ============================================

/**
 * Timer code block that needs cleanup when removed
 *
 * Usage:
 * ```timer
 * 60
 * ```
 */
class TimerRenderChild extends MarkdownRenderChild {
  private intervalId: number | null = null;
  private seconds: number;

  constructor(containerEl: HTMLElement, seconds: number) {
    super(containerEl);
    this.seconds = seconds;
  }

  onload(): void {
    this.render();
    this.startTimer();
  }

  onunload(): void {
    // Clean up interval when element is removed from DOM
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
    }
  }

  private render(): void {
    this.containerEl.empty();
    this.containerEl.addClass('timer-container');

    const display = this.containerEl.createDiv({ cls: 'timer-display' });
    display.setText(this.formatTime(this.seconds));
  }

  private startTimer(): void {
    this.intervalId = window.setInterval(() => {
      this.seconds--;
      if (this.seconds <= 0) {
        this.seconds = 0;
        if (this.intervalId !== null) {
          window.clearInterval(this.intervalId);
        }
        this.containerEl.addClass('timer-finished');
      }

      const display = this.containerEl.querySelector('.timer-display');
      if (display) {
        display.setText(this.formatTime(this.seconds));
      }
    }, 1000);
  }

  private formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

function registerTimerProcessor(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor(
    'timer',
    (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
      const seconds = parseInt(source.trim(), 10);

      if (isNaN(seconds) || seconds <= 0) {
        el.createEl('p', { text: 'Invalid timer value', cls: 'timer-error' });
        return;
      }

      // Create render child for proper cleanup
      const child = new TimerRenderChild(el, seconds);
      ctx.addChild(child);
    }
  );
}

// ============================================
// Example 6: Accessing Context Information
// ============================================

/**
 * Processor that uses context (file path, frontmatter, etc.)
 */
function createContextAwareProcessor(): MarkdownPostProcessor {
  return (el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    // Access source file path
    const sourcePath = ctx.sourcePath;

    // Access frontmatter (if available)
    const frontmatter = ctx.frontmatter;

    // Access section info (which part of document is being rendered)
    const sectionInfo = ctx.getSectionInfo(el);

    // Example: Add file info to first paragraph
    const firstPara = el.querySelector('p');
    if (firstPara && sectionInfo?.lineStart === 0) {
      const info = firstPara.createSpan({ cls: 'file-info' });
      info.setText(` [${sourcePath}]`);
    }
  };
}

// ============================================
// Plugin Registration
// ============================================

export default class MarkdownProcessorPlugin extends Plugin {
  async onload() {
    // Register post processors
    this.registerMarkdownPostProcessor(createCopyButtonProcessor(this));
    this.registerMarkdownPostProcessor(createHighlightProcessor());
    this.registerMarkdownPostProcessor(createExternalLinkProcessor());

    // Register code block processors
    registerChartProcessor(this);
    registerQuoteProcessor(this);
    registerTimerProcessor(this);

    // Context-aware processor (lower priority = runs later)
    this.registerMarkdownPostProcessor(createContextAwareProcessor(), 100);
  }
}

// ============================================
// Styles (add to styles.css)
// ============================================

/*
/* Copy button */
pre {
  position: relative;
}

.copy-code-button {
  position: absolute;
  top: 8px;
  right: 8px;
  background: var(--interactive-normal);
  border: none;
  border-radius: 4px;
  padding: 4px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

pre:hover .copy-code-button {
  opacity: 1;
}

/* Highlight */
.custom-highlight {
  background: rgba(255, 230, 0, 0.4);
  padding: 0 2px;
  border-radius: 2px;
}

/* External link icon */
.external-link-icon {
  display: inline-block;
  margin-left: 2px;
  --icon-size: 12px;
  vertical-align: middle;
  opacity: 0.7;
}

/* Chart */
.simple-chart {
  padding: var(--size-4-2);
}

.chart-row {
  display: flex;
  align-items: center;
  gap: var(--size-4-2);
  margin-bottom: var(--size-4-1);
}

.chart-label {
  width: 100px;
  text-align: right;
}

.chart-bar-container {
  flex: 1;
  background: var(--background-modifier-border);
  border-radius: 4px;
  height: 20px;
}

.chart-bar {
  height: 100%;
  background: var(--interactive-accent);
  border-radius: 4px;
  transition: width 0.3s;
}

.chart-value {
  width: 40px;
  text-align: right;
  color: var(--text-muted);
}

/* Quote */
.fetched-quote {
  border-left: 3px solid var(--interactive-accent);
  padding-left: var(--size-4-3);
  font-style: italic;
}

.fetched-quote cite {
  display: block;
  margin-top: var(--size-4-2);
  font-style: normal;
  color: var(--text-muted);
}

/* Timer */
.timer-container {
  display: inline-block;
  padding: var(--size-4-2) var(--size-4-3);
  background: var(--background-secondary);
  border-radius: var(--radius-m);
}

.timer-display {
  font-family: var(--font-monospace);
  font-size: 1.5em;
}

.timer-finished .timer-display {
  color: var(--text-error);
}

/* Errors */
.chart-error,
.quote-error,
.timer-error {
  color: var(--text-error);
  font-style: italic;
}
*/
