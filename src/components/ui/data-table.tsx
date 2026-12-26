import { useTheme } from '@/theme/use-theme'
import { cn } from '@/lib/utils'
import React, { useMemo } from 'react'
import { Inbox, Loader2 } from 'lucide-react'
import {
  columnGroups,
  flattenColumns,
  isTotalKind,
  rowIndents,
  type ColumnTone,
  type TableRowKind,
} from './table-columns'
import { indentClass, tableTheme as t } from './table-theme'

// Report table. Borders on every cell, a sticky header
// with optional group headings (child columns under a parent heading), striped
// rows, whole-column colours (receipt green, issue red, ...), section headings
// and subtotal / total / grand total rows. Its look lives in table-theme.ts.

/** Gap column: narrow, page background, no top or bottom borders, only the side lines. */
const SPACER = 'w-3 min-w-3 max-w-3 !p-0 !border-y-0 !bg-card'

export type DataTableColumn<T> = {
  key: string
  label: React.ReactNode
  align?: 'left' | 'right' | 'center'
  /** Right aligned, digits lined up. */
  numeric?: boolean
  /** Background of the whole column. */
  tone?: ColumnTone
  /** Neighbouring columns with the same group share a heading above them. */
  group?: string
  /** Child columns under this column's heading. A child's key is joined to the parent's ("weight" + "Receipt"). */
  children?: DataTableColumn<T>[]
  /**
   * On a grouping column (one with children): lines between its child columns, in the sub heading
   * row and the body. Default: none (lines only at the group's edges).
   * - true: lines in the table's usual border colour.
   * - a class string: lines in that colour, e.g. "!border-r-slate-500" (keep the "!" so it beats the theme).
   * The table-wide subHeaderBorder prop turns plain lines on for every group.
   */
  subBorder?: boolean | string
  width?: string | number
  /** An empty gap column with no borders above or below (e.g. between the two halves of a two-across report). Default false. */
  spacer?: boolean
  /** Keep the value on one line (default true). */
  nowrap?: boolean
  className?: string
  headerClassName?: string
  /** The cell's content. Default: row[key]. */
  render?: (row: T, index: number) => React.ReactNode
}

export type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey?: (row: T, index: number) => React.Key
  /** Kind of each row (default data). Section rows show rowLabel across the full width. */
  rowKind?: (row: T, index: number) => TableRowKind
  /** Text of section / subsection rows. Default: row.label. */
  rowLabel?: (row: T) => React.ReactNode
  /** Rows kept at the bottom of the scroll box (totals). Kind from rowKind, default grand. */
  footerRows?: T[]
  /** A whole <tfoot> of your own, when footerRows is not enough. */
  footer?: React.ReactNode
  rowClassName?: (row: T, index: number) => string | undefined
  rowTitle?: (row: T, index: number) => string | undefined
  onRowClick?: (row: T, index: number) => void
  onRowDoubleClick?: (row: T, index: number) => void
  isRowSelected?: (row: T, index: number) => boolean
  /** Alternate row shading (default true). */
  striped?: boolean
  /** Highlight the row under the mouse (default true). */
  hoverable?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Scroll inside the table, e.g. "60vh" or "calc(100vh - 16rem)"; the header stays on top. */
  maxHeight?: string
  /** Border and rounded corners around the table (default true). */
  framed?: boolean
  className?: string
  /** Indent the first column under section / subsection rows (default true). */
  indent?: boolean
  /** Blank rows added so the table keeps its height (e.g. 10). */
  minRows?: number
  loading?: boolean
  emptyMessage?: React.ReactNode
  /** Colour scheme: default (primary colour) or black headings and borders. Default "default". */
  variant?: 'default' | 'black' | 'white'
  /** full: stretch to the box width (default; "auto" is the same). fixed: only as wide as the content. */
  layout?: 'full' | 'auto' | 'fixed'
  /** full fills the width of its box, fit is only as wide as the content. Default "full". */
  width?: 'full' | 'fit'
  /**
   * Border classes for both heading rows (group headings and column headings),
   * e.g. "!border-white/60" or "!border-black". Default: the variant's headBorder.
   */
  headerBorder?: string
  /** Border colour classes for body cells (rows, totals, blank rows), e.g. "!border-black/30". Default: the variant's cell. */
  cellBorder?: string
  /**
   * Lines between child columns of a group (sub heading row and body). Default false:
   * a group (e.g. RECEIPT: GROSS, TOUCH, PUREWT, AMOUNT) has lines only at its edges.
   */
  subHeaderBorder?: boolean
  /** Whole-column backgrounds from column tone (receipt green, issue red, ...). Default true. */
  columnColors?: boolean
  'aria-label'?: string
}

const alignClass = (align?: 'left' | 'right' | 'center') =>
  align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'

const widthStyle = (width?: string | number): React.CSSProperties | undefined =>
  width == null ? undefined : { width, minWidth: width }

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowKind,
  rowLabel,
  footerRows,
  footer,
  rowClassName,
  rowTitle,
  onRowClick,
  onRowDoubleClick,
  isRowSelected,
  striped = true,
  hoverable = true,
  size = 'sm',
  maxHeight,
  framed = true,
  className = '',
  indent = true,
  minRows = 0,
  loading = false,
  emptyMessage = 'No records to show.',
  variant = 'default',
  layout = 'full',
  width = 'full',
  columnColors = false,
  headerBorder,
  cellBorder,
  subHeaderBorder = false,
  ...aria
}: DataTableProps<T>) {
  const options = useTheme((state) => state.options)
  const leaves = useMemo(() => flattenColumns(columns), [columns])
  const groups = useMemo(() => columnGroups(leaves), [leaves])
  const hasGroups = groups.length > 0
  const kinds = useMemo(
    () => rows.map((row, i) => rowKind?.(row, i) ?? 'data'),
    [rows, rowKind],
  )
  const indents = useMemo(
    () => (indent ? rowIndents(kinds) : kinds.map(() => 0)),
    [kinds, indent],
  )
  const lastIndex = leaves.length - 1
  const pad = t.pad[size]

  const variantStyle = t.variant[variant]
  const v =
    options.headerTone === 'Default'
      ? variantStyle
      : { ...variantStyle, head: '', group: '' }
  const fixed = layout === 'fixed'
  const wrap = (nowrap?: boolean) => (nowrap === false ? '' : 'whitespace-nowrap')
  const bodyBorder = cellBorder ?? v.cell
  // A child column that is not the last one of its group (e.g. GROSS, TOUCH under RECEIPT).
  // Unless subHeaderBorder is set, these get no right border in the sub heading row or the body,
  // so each group reads as one block and only the group edges have lines.
  const insideGroup = (index: number) => {
    if (!leaves[index]?.groupKey) return false
    const group = groups.find((g) => index >= g.start && index < g.start + g.span)
    return !!group && index < group.start + group.span - 1
  }
  const innerChild = (index: number) =>
    !subHeaderBorder && !leaves[index]?.subBorder && insideGroup(index)
  // Colour of the line between child columns, when the grouping column gives one (subBorder: "class").
  const innerColor = (index: number) => {
    const sb = leaves[index]?.subBorder
    return typeof sb === 'string' && insideGroup(index) ? sb : ''
  }
  const border = (index: number) =>
    `${t.cellBorder} ${bodyBorder} ${index === lastIndex || innerChild(index) ? 'border-r-0' : innerColor(index)}`
  // Heading cells (both rows) use their own border colour, so it shows on the coloured heading.
  const headBorder = (index: number) =>
    `${t.headBorder} ${headerBorder ?? v.headBorder} ${index === lastIndex ? 'border-r-0' : ''}`
  // Column colours off: headings and cells use the plain style.
  const toneOf = (tone?: ColumnTone) => (columnColors ? (tone ?? 'none') : 'none')

  // ----- header -----
  const top: React.ReactNode[] = []
  const sub: React.ReactNode[] = []
  leaves.forEach((column, index) => {
    const head = `${t.head} ${t.headPad[size]} ${headBorder(index)} ${column.headerClassName ?? ''} ${v.head}`
    if (column.spacer) {
      top.push(
        <th
          key={column.key}
          rowSpan={hasGroups ? 2 : 1}
          aria-hidden
          className={`${headBorder(index)} ${SPACER}`}
        />,
      )
      return
    }
    if (!column.groupKey) {
      top.push(
        <th
          key={column.key}
          data-number={column.numeric}
          scope="col"
          rowSpan={hasGroups ? 2 : 1}
          style={widthStyle(column.width)}
          className={`${head} ${t.headTone[toneOf(column.tone)]} ${alignClass(column.align ?? (column.numeric ? 'right' : 'left'))} ${hasGroups ? 'align-bottom' : ''}`}
        >
          {column.label}
        </th>,
      )
      return
    }
    const group = groups.find((g) => g.start === index)
    if (group) {
      const end = group.start + group.span - 1
      top.push(
        <th
          key={`group-${column.groupKey}-${index}`}
          scope="colgroup"
          colSpan={group.span}
          className={`${t.head} ${t.headPad[size]} ${headBorder(end)} text-center ${t.groupTone[toneOf(column.groupTone)]} ${v.group}`}
        >
          {column.group ?? column.groupKey}
        </th>,
      )
    }
    // Child headings: no borders unless subHeaderBorder is set (the group heading above keeps its border).
    const subHead =
      subHeaderBorder || column.subBorder
        ? `${head} ${innerColor(index)}`
        : `${t.head} ${t.headPad[size]} border-0 ${innerChild(index) || index === lastIndex ? '' : `border-r ${headerBorder ?? v.headBorder}`} ${column.headerClassName ?? ''} ${v.head}`
    sub.push(
      <th
        key={column.key}
        data-number={column.numeric}
        scope="col"
        style={widthStyle(column.width)}
        className={`${subHead} ${t.headTone[toneOf(column.tone)]} ${alignClass(column.align ?? (column.numeric ? 'right' : 'left'))}`}
      >
        {column.label}
      </th>,
    )
  })

  // ----- body -----
  const stripes = useMemo(() => {
    let run = 0
    const flags: boolean[] = []
    for (const kind of kinds) {
      run = kind === 'data' ? run + 1 : 0
      flags.push(run > 0 && run % 2 === 0)
    }
    return flags
  }, [kinds])
  const renderRow = (
    row: T,
    index: number,
    kind: TableRowKind,
    level: number,
    place: 'body' | 'foot',
    isLastRow: boolean,
  ) => {
    const key = rowKey?.(row, index) ?? `${place}-${index}`
    const bottom = isLastRow ? '[&>td]:border-b-0' : ''
    const extra = rowClassName?.(row, index) ?? ''
    const title = rowTitle?.(row, index)

    if (kind === 'section' || kind === 'subsection') {
      const label = rowLabel ? rowLabel(row) : (row as { label?: React.ReactNode })?.label
      return (
        <tr
          key={key}
          className={`${bottom} ${extra}`}
          title={title}
        >
          <td
            colSpan={leaves.length}
            className={`${pad} ${t.cellBorder} ${bodyBorder} border-r-0 ${t.rowKind[kind]} ${indentClass[level] ?? ''}`}
          >
            {label}
          </td>
        </tr>
      )
    }

    const total = isTotalKind(kind)
    const alt = options.stripes && striped && !total && stripes[index]

    const clickable = !!(onRowClick || onRowDoubleClick)
    const selected = isRowSelected?.(row, index) ?? false
    return (
      <tr
        key={key}
        data-total={total || undefined}
        title={title}
        className={cn(
          bottom,
          total && t.rowKind[kind],
          alt && t.stripe,
          options.rowHover && hoverable && !total && t.hover,
          selected && 'font-semibold',
          clickable &&
            !total &&
            'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
          extra,
        )}
        onClick={!total && onRowClick ? () => onRowClick(row, index) : undefined}
        // Clickable rows can be reached with Tab and opened with Enter or Space.
        tabIndex={onRowClick && !total ? 0 : undefined}
        onKeyDown={
          onRowClick && !total
            ? (event) => {
                if (
                  event.target === event.currentTarget &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.preventDefault()
                  onRowClick(row, index)
                }
              }
            : undefined
        }
        onDoubleClick={
          !total && onRowDoubleClick ? () => onRowDoubleClick(row, index) : undefined
        }
        aria-selected={isRowSelected ? selected : undefined}
      >
        {leaves.map((column, colIndex) => {
          if (column.spacer)
            return (
              <td
                key={column.key}
                aria-hidden
                className={`${border(colIndex)} ${SPACER}`}
              />
            )
          const value = column.render
            ? column.render(row, index)
            : ((row as Record<string, unknown>)?.[column.key] as React.ReactNode)
          const tone = total ? t.rowKind[kind] : t.cellTone[toneOf(column.tone)]
          return (
            <td
              key={column.key}
              data-number={column.numeric}
              data-negative={
                column.numeric &&
                Number((row as Record<string, unknown>)[column.key] ?? value) < 0
              }
              style={widthStyle(column.width)}
              className={cn(
                pad,
                border(colIndex),
                tone,
                column.numeric && t.numeric,
                alignClass(column.align ?? (column.numeric ? 'right' : 'left')),
                wrap(column.nowrap),
                colIndex === 0 && indentClass[level],
                column.className,
              )}
            >
              {value}
            </td>
          )
        })}
      </tr>
    )
  }

  const blank = Math.max(0, minRows - rows.length)
  const hasFoot = !!footerRows?.length || !!footer

  const body = loading ? (
    <tr>
      <td
        colSpan={leaves.length}
        className={`${t.empty} border-0`}
      >
        <span className="inline-flex items-center gap-1">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </span>
      </td>
    </tr>
  ) : rows.length === 0 && !blank ? (
    <tr>
      <td
        colSpan={leaves.length}
        className="border-0"
      >
        <div className={t.empty}>
          <Inbox className="h-6 w-6" />
          {emptyMessage}
        </div>
      </td>
    </tr>
  ) : (
    <>
      {rows.map((row, index) =>
        renderRow(
          row,
          index,
          kinds[index],
          indents[index],
          'body',
          !hasFoot && !blank && index === rows.length - 1,
        ),
      )}
      {Array.from({ length: blank }, (_, i) => (
        <tr
          key={`blank-${i}`}
          aria-hidden
          className={
            options.stripes && striped && (rows.length + i) % 2 === 1 ? t.stripe : ''
          }
        >
          {leaves.map((column, colIndex) => (
            <td
              key={column.key}
              className={`${pad} ${border(colIndex)} ${t.cellTone[toneOf(column.tone)]} ${!hasFoot && i === blank - 1 ? 'border-b-0' : ''}`}
            >
              &nbsp;
            </td>
          ))}
        </tr>
      ))}
    </>
  )

  return (
    <div
      className={`${framed ? `${t.frame} ${v.frame}` : 'relative overflow-auto bg-card'} ${t.layout[layout].frame} ${className}`}
      style={maxHeight ? { maxHeight } : undefined}
    >
      <table
        className={`${t.table} ${fixed ? t.layout.fixed.table : t.width[width]}`}
        aria-label={aria['aria-label']}
      >
        {/* Column widths come from here: with layout fixed the browser sizes columns from
                    the first row, which is the group heading row when there are child columns. */}
        <colgroup>
          {leaves.map((column) => (
            <col
              key={column.key}
              style={column.width != null ? { width: column.width } : undefined}
            />
          ))}
        </colgroup>
        <thead className={options.stickyColumns ? 'sticky top-0 z-10' : undefined}>
          <tr>{top}</tr>
          {hasGroups && <tr>{sub}</tr>}
        </thead>
        <tbody>{body}</tbody>
        {footerRows?.length ? (
          <tfoot className={t.foot}>
            {footerRows.map((row, i) =>
              renderRow(
                row,
                rows.length + i,
                rowKind?.(row, rows.length + i) ?? 'grand',
                0,
                'foot',
                i === footerRows.length - 1,
              ),
            )}
          </tfoot>
        ) : null}
        {footer}
      </table>
    </div>
  )
}
