import { useMemo } from 'react'
import type { ColDef } from 'ag-grid-community'
import './data-grid.css'
import { rowHeight } from '@/theme/workspace'
import { useTheme } from '@/theme/use-theme'
import { AgGridProvider, AgGridReact, type AgGridReactProps } from 'ag-grid-react'
import {
  CellApiModule,
  RowSelectionModule,
  ExternalFilterModule,
  RowApiModule,
  RenderApiModule,
  TextEditorModule,
  SelectEditorModule,
  EventApiModule,
  ScrollApiModule,
  CellStyleModule,
  RowStyleModule,
  ClientSideRowModelModule,
  ClientSideRowModelApiModule,
  TextFilterModule,
  NumberFilterModule,
  QuickFilterModule,
  PaginationModule,
  ColumnApiModule,
  CsvExportModule,
  themeQuartz,
} from 'ag-grid-community'

const modules = [
  CellApiModule,
  RowSelectionModule,
  ExternalFilterModule,
  RowApiModule,
  RenderApiModule,
  TextEditorModule,
  SelectEditorModule,
  EventApiModule,
  ScrollApiModule,
  CellStyleModule,
  RowStyleModule,
  ClientSideRowModelModule,
  ClientSideRowModelApiModule,
  TextFilterModule,
  NumberFilterModule,
  QuickFilterModule,
  PaginationModule,
  ColumnApiModule,
  CsvExportModule,
]
const theme = themeQuartz.withParams({
  backgroundColor: 'var(--card)',
  foregroundColor: 'var(--foreground)',
  headerBackgroundColor: 'var(--table-head)',
  headerFontWeight: 600,
  headerTextColor: 'var(--table-head-text)',
  accentColor: 'var(--brand-ink)',
  borderColor: 'var(--border)',
  rowHoverColor: 'var(--muted)',
  fontFamily: 'inherit',
  fontSize: 'var(--table-size)',
  rowHeight: 48,
  headerHeight: 42,
  wrapperBorderRadius: 10,
})
const defaults = { sortable: true, resizable: true, filter: true, minWidth: 125, flex: 1 }

export function DataGrid<T>({
  height = 395,
  ariaLabel,
  ...props
}: AgGridReactProps<T> & { height?: number; ariaLabel?: string }) {
  const heightPerRow = useTheme(rowHeight)
  const sticky = useTheme((state) => state.options.stickyColumns)
  const hover = useTheme((state) => state.options.rowHover)
  const columnDefaults = useMemo<ColDef<T>>(
    () => ({
      ...defaults,
      ...props.defaultColDef,
      cellClassRules: {
        'negative-value': ({ value }) => typeof value === 'number' && value < 0,
        ...props.defaultColDef?.cellClassRules,
      },
    }),
    [props.defaultColDef],
  )
  return (
    <div
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel}
      style={sticky ? { height } : { maxHeight: height, overflow: 'auto' }}
      className="workspace-grid min-w-0"
    >
      <AgGridProvider modules={modules}>
        <AgGridReact<T>
          theme={theme}
          rowHeight={heightPerRow}
          domLayout={sticky ? 'normal' : 'autoHeight'}
          suppressRowHoverHighlight={!hover}
          headerHeight={Math.min(heightPerRow, 42)}
          {...props}
          defaultColDef={columnDefaults}
        />
      </AgGridProvider>
    </div>
  )
}
