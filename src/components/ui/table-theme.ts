import type { ColumnTone, TableRowKind } from './table-columns'

const overlay = {
  stripe:
    '[&>td]:shadow-[inset_0_0_0_9999px_rgba(15,23,42,0.045)] dark:[&>td]:shadow-[inset_0_0_0_9999px_rgba(255,255,255,0.04)]',
  hover:
    'hover:[&>td]:shadow-[inset_0_0_0_9999px_color-mix(in_srgb,var(--primary)_12%,transparent)]',
  selected:
    'font-semibold [&>td]:!bg-[color-mix(in_srgb,var(--primary)_16%,var(--card))] [&>td:first-child]:shadow-[inset_3px_0_0_var(--primary)]',
}

export const tableTheme = {
  /** Scroll box around the table. */
  frame: 'relative overflow-auto rounded-lg border border-border bg-card shadow-sm',
  table: 'workspace-table border-separate border-spacing-0 text-xs text-foreground',
  /** Table width: full = fills its box, fit = only as wide as its content. */
  width: { full: 'w-full', fit: 'w-max' },
  /**
   * full = the table stretches to the width of its box (auto is the same).
   * fixed = the table is only as wide as its content, and the frame shrinks with it.
   */
  layout: {
    full: { table: 'w-full', frame: '' },
    auto: { table: 'w-full', frame: '' },
    fixed: { table: 'w-max', frame: 'w-fit max-w-full' },
  },
  variant: {
    default: {
      frame: '',
      cell: '',
      head: '!bg-primary !text-primary-foreground',
      group: '!bg-primary !text-primary-foreground',
      /** Borders of both heading rows. */
      headBorder: '!border-white/40',
    },
    black: {
      frame: '!border-white dark:!border-slate-300',
      cell: '!border-black/30 dark:!border-slate-300',
      head: '!bg-primary !text-primary-foreground',
      group: '!bg-primary !text-primary-foreground',
      /** Borders of both heading rows. */
      headBorder: '!border-white/40',
    },
    white: {
      frame: '!border-border',
      cell: '!border-border',
      head: '!bg-[color-mix(in_srgb,var(--primary)_12%,var(--card))] !text-foreground',
      group: '!bg-[color-mix(in_srgb,var(--primary)_12%,var(--card))] !text-foreground',
      /** Borders of both heading rows. */
      headBorder: '!border-border',
    },
  },
  /** Heading cells (both rows): right and bottom border; the colour comes from the variant's headBorder. */
  headBorder: 'border-b border-r',
  /** Every cell: right and bottom border (the frame draws the outside edge). */
  cellBorder: 'border-b border-r border-border',
  pad: { sm: 'px-2 py-1', md: 'px-2 py-1.5', lg: 'px-2.5 py-2' },
  headPad: { sm: 'px-1 py-1', md: 'px-2 py-1.5', lg: 'px-2.5 py-2' },
  head: 'whitespace-nowrap bg-primary text-2xs font-bold uppercase tracking-wide',
  /** Header colours (opaque, so the sticky header hides the rows under it). */
  headTone: {
    none: 'bg-[color-mix(in_srgb,var(--primary)_13%,var(--card))] text-brand-ink',
    receipt: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    issue: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    accent: 'bg-[color-mix(in_srgb,var(--primary)_22%,var(--card))] text-brand-ink',
    muted: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  } satisfies Record<ColumnTone | 'none', string>,
  /** Group heading above child columns: a shade stronger than the child headings. */
  groupTone: {
    none: 'bg-[color-mix(in_srgb,var(--primary)_20%,var(--card))] text-brand-ink',
    receipt: 'bg-emerald-200 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100',
    issue: 'bg-red-400 text-red-900 dark:bg-red-900 dark:text-red-100',
    accent: 'bg-[color-mix(in_srgb,var(--primary)_30%,var(--card))] text-brand-ink',
    muted: 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-100',
  } satisfies Record<ColumnTone | 'none', string>,
  /** Whole-column backgrounds in the body. */
  cellTone: {
    none: '',
    receipt: 'bg-emerald-500/10',
    issue: 'bg-red-500/10',
    accent: 'bg-[color-mix(in_srgb,var(--primary)_6%,var(--card))]',
    muted: 'bg-slate-50 dark:bg-slate-800/40',
  } satisfies Record<ColumnTone | 'none', string>,
  /** Row backgrounds by kind (totals cover the column colours). */
  rowKind: {
    data: '',
    section: 'bg-card pt-3 text-xs font-bold text-brand-ink',
    subsection: 'bg-card font-semibold text-brand-ink',
    subtotal: 'bg-muted font-semibold',
    total: 'bg-muted font-bold',
    grand:
      'border-t-0 border-t-slate-500 bg-[color-mix(in_srgb,var(--primary)_16%,var(--card))] font-bold dark:border-t-slate-400',
  } satisfies Record<TableRowKind, string>,
  stripe: overlay.stripe,
  hover: overlay.hover,
  selected: overlay.selected,
  numeric: 'text-right tabular-nums',
  /** Sticky footer (totals) row. */
  foot: 'sticky bottom-0 z-[5]',
  empty: 'px-4 py-8 text-center text-sm text-muted-foreground',
  /** Cancelled entries: red, struck through. Use with rowClassName. */
  cancelled:
    'line-through decoration-red-700/60 [&>td]:!bg-red-200 dark:[&>td]:!bg-red-500/30',
}

export const indentClass = ['', 'pl-4', 'pl-8'] as const
