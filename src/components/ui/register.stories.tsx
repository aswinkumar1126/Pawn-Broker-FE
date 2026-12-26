import { DataGrid } from './data-grid'

export default { title: 'Examples/Register' }
export function Register() {
  return (
    <DataGrid
      height={300}
      rowData={[
        { reference: 'DEMO-001', item: 'Ring' },
        { reference: 'DEMO-002', item: 'Chain' },
      ]}
      columnDefs={[{ field: 'reference' }, { field: 'item' }]}
    />
  )
}
