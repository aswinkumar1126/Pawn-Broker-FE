import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { useState } from 'react'
import { Building2, UsersRound, ReceiptText } from 'lucide-react'
import {
  BranchSelector,
  EmployeeSelector,
  LoanNumberInput,
} from '@/components/business/loan-controls'
import { AmountInWords } from '@/components/business/amount-in-words'
import {
  CurrencyDisplay,
  FinancialSummary,
  LoanStatusBadge,
} from '@/components/business/finance'
import { ReceiptPreview } from '@/components/business/receipt-preview'
import { Card, CardHeader } from '@/components/ui/card'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { NumberField, TextField, TextareaField } from '@/components/form/fields'
import type { Choice } from '@/components/form/searchable-select'
import { branchOptions, employees } from '../content/loan-tools'

export function LoanTools() {
  const format = useDisplay()
  const [branch, setBranch] = useState<(typeof branchOptions)[number] | null>(
    branchOptions[0],
  )
  const [reference, setReference] = useState(branchOptions[0].loans[0].reference)
  const [team, setTeam] = useState<Choice[]>(employees)
  const [selected, setSelected] = useState<Choice[]>([])
  const [adding, setAdding] = useState(false)
  const loan = branch?.loans.find(
    (item) => item.reference === reference.trim().toUpperCase(),
  )
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="grid min-w-0 gap-5">
        <Card>
          <CardHeader
            title="Loan lookup"
            action={
              <Building2
                size={18}
                className="text-brand-ink"
              />
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <BranchSelector
              options={branchOptions}
              value={branch}
              onChange={(next) => {
                setBranch(next)
                setReference(next?.loans[0].reference ?? '')
              }}
            />
            <LoanNumberInput
              list="demo-loans"
              disabled={!branch}
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              error={reference && !loan ? 'No matching loan at this branch.' : undefined}
            />
            <datalist id="demo-loans">
              {branch?.loans.map((item) => (
                <option
                  key={item.reference}
                  value={item.reference}
                >
                  {format.customer(item.customer.label)}
                </option>
              ))}
            </datalist>
          </div>
        </Card>
        <Card>
          <CardHeader
            title="Team selection"
            action={
              <UsersRound
                size={18}
                className="text-brand-ink"
              />
            }
          />
          <EmployeeSelector
            multiple
            clearable
            label="Employees"
            options={team}
            value={selected}
            onChange={setSelected}
            onAddNew={() => setAdding(true)}
            placeholder="Search employees"
          />
        </Card>
        <Card>
          <CardHeader title="Field limits" />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Packet code"
              minLength={3}
              maxLength={12}
              hint="3–12 characters"
              placeholder="PK-680"
            />
            <NumberField
              label="Item count"
              min={1}
              max={50}
              maxLength={2}
              precision={0}
              hint="1–50 · 2 digits"
              inputMode="numeric"
            />
            <TextField
              label="Customer ID"
              disabled
              value={loan?.customer.id ?? ''}
            />
            <NumberField
              label="Recorded weight"
              unit={weightUnit}
              disabled
              value={loan ? format.weight(loan.weight) : ''}
            />
            <div className="sm:col-span-2">
              <TextareaField
                label="Remarks"
                rows={4}
                maxLength={250}
                placeholder="Add a sample remark…"
              />
            </div>
          </div>
        </Card>
      </div>
      <Card>
        <CardHeader
          title="Receipt preview"
          action={
            <ReceiptText
              size={18}
              className="text-brand-ink"
            />
          }
        />
        {loan && branch ? (
          <ReceiptPreview title={'Sample loan · ' + loan.reference}>
            <FinancialSummary
              rows={[
                { label: 'Branch', value: branch.label },
                { label: 'Customer', value: format.customer(loan.customer.label) },
                { label: 'Item', value: loan.item + ' · ' + loan.purity },
                { label: 'Status', value: <LoanStatusBadge status={loan.status} /> },
                {
                  label: 'Amount',
                  value: <CurrencyDisplay value={String(loan.amount)} />,
                },
              ]}
            />
            <AmountInWords value={String(loan.amount)} />
          </ReceiptPreview>
        ) : (
          <p className="text-muted-foreground">
            Choose a branch and a valid loan number to preview the sample.
          </p>
        )}
      </Card>
      <Modal
        open={adding}
        onOpenChange={setAdding}
        title="Add sample employee"
        description="This name stays in the current example."
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            const label = String(new FormData(event.currentTarget).get('employee')).trim()
            if (!label) return
            const employee = { label, id: 'EMP-' + (team.length + 1) }
            setTeam([...team, employee])
            setSelected([...selected, employee])
            setAdding(false)
          }}
        >
          <TextField
            name="employee"
            label="Employee name"
            required
            minLength={2}
            maxLength={60}
            pattern=".*\S.*"
          />
          <Button type="submit">Add employee</Button>
        </form>
      </Modal>
    </div>
  )
}
