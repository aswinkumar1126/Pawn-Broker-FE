// Column helpers shared by the screen table (DataTable) and the exports
// (Print, PDF, Excel), so both read columns the same way.

/** Background of a whole column: receipt light green, issue light red, accent / muted for others. */
export type ColumnTone = 'receipt' | 'issue' | 'accent' | 'muted'

/**
 * data = an ordinary line; section / subsection = a heading across the whole
 * width (label only); subtotal / total / grand = totals, shaded and bold.
 */
export type TableRowKind =
  'data' | 'section' | 'subsection' | 'subtotal' | 'total' | 'grand'

export const isTotalKind = (kind: TableRowKind) =>
  kind === 'subtotal' || kind === 'total' || kind === 'grand'

type ColumnLike = {
  key: string
  label: unknown
  /** Columns with the same group share a heading above them (e.g. RECEIPT). */
  group?: string
  tone?: ColumnTone
  groupKey?: string
  groupTone?: ColumnTone
  /** Child columns shown under this column's heading. */
  children?: ColumnLike[]
}

export type LeafColumn<C> = Omit<C, 'children'> & {
  /** Same value for every column under one group heading. */
  groupKey?: string
  /** Background of the group heading (the parent's tone, or the children's when they all match). */
  groupTone?: ColumnTone
}

/**
 * Turns child columns into flat columns under a group heading.
 * A child's key is joined to its parent's: WEIGHT + Receipt = "weightReceipt".
 */
export function flattenColumns<C extends ColumnLike>(columns: C[]): LeafColumn<C>[] {
  const out: LeafColumn<C>[] = []
  for (const column of columns) {
    const { children, ...rest } = column
    if (!children?.length) {
      // Already flat columns keep their group details (flattening twice changes nothing).
      out.push({
        ...(rest as Omit<C, 'children'>),
        groupKey: column.groupKey ?? column.group,
        groupTone: column.groupTone ?? (column.group ? column.tone : undefined),
      })
      continue
    }
    const tones = new Set(children.map((child) => child.tone ?? column.tone))
    const groupTone = column.tone ?? (tones.size === 1 ? [...tones][0] : undefined)
    for (const child of children as C[]) {
      const leaf = { ...child }
      delete leaf.children
      out.push({
        ...(rest as Omit<C, 'children'>),
        ...(leaf as Omit<C, 'children'>),
        key: `${column.key}${child.key}`,
        group:
          typeof column.label === 'string' ? column.label : (column.group ?? column.key),
        groupKey: column.key,
        groupTone,
        tone: child.tone ?? column.tone,
      })
    }
  }
  return out
}

/** Header layout: groups of neighbouring columns that share a heading. */
export function columnGroups<C extends { groupKey?: string }>(leaves: C[]) {
  const groups: { start: number; span: number; column: C }[] = []
  leaves.forEach((column, index) => {
    if (!column.groupKey) return
    const last = groups[groups.length - 1]
    if (last && leaves[index - 1]?.groupKey === column.groupKey) last.span++
    else groups.push({ start: index, span: 1, column })
  })
  return groups
}

/**
 * Indent level of each row: rows under a section are level 1, under a
 * subsection level 2 (used for the first column, on screen and in exports).
 */
export function rowIndents(kinds: TableRowKind[]) {
  let level = 0
  return kinds.map((kind) => {
    if (kind === 'section') {
      level = 1
      return 0
    }
    if (kind === 'subsection') {
      level = 2
      return 1
    }
    if (kind === 'grand' || kind === 'total') return 0
    return level
  })
}
