import { useState } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import {
  CurrencyInput,
  WeightInput,
  PercentageInput,
  SelectField,
  DateField,
  TextareaField,
} from './fields'
import { SearchableSelect, type Choice } from './searchable-select'

export default { title: 'Forms/Controls' }

export function FormFields() {
  return (
    <Card className="max-w-xl">
      <CardHeader title="Loan details" />
      <div className="grid gap-4 sm:grid-cols-2">
        <CurrencyInput
          label="Requested amount"
          defaultValue="82500"
        />
        <WeightInput
          label="Weight"
          defaultValue="18.350"
        />
        <PercentageInput
          label="Interest"
          error="Enter a percentage."
        />
        <SelectField
          label="Purity"
          options={['22K', '18K']}
        />
        <DateField label="Loan date" />
        <TextareaField
          label="Remarks"
          placeholder="Optional"
        />
      </div>
    </Card>
  )
}

const branches = [
  { id: 'north', label: 'North branch' },
  { id: 'south', label: 'South branch' },
]
export function BranchLookup() {
  const [branch, setBranch] = useState<Choice | null>(null)
  return (
    <SearchableSelect
      label="Branch"
      options={branches}
      value={branch}
      onChange={setBranch}
    />
  )
}
