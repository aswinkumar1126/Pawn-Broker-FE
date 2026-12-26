import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useState, type ReactNode } from 'react'
import {
  PanelsTopLeft,
  PanelRight,
  ContactRound,
  ChevronDown,
  List,
  SlidersHorizontal,
  ReceiptText,
  NotebookPen,
  ArrowUpRight,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FloatingPanel } from '@/components/ui/floating-panel'
import { Drawer } from '@/components/ui/overlay'
import { HoverCard, Popover } from '@/components/ui/popover'
import { Menu } from '@/components/ui/menu'
import { Switch } from '@/components/ui/choice'
import { TextareaField } from '@/components/form/fields'
import { CustomerCard } from '@/components/business/customer'
import {
  CurrencyDisplay,
  FinancialSummary,
  LoanStatusBadge,
  WeightDisplay,
} from '@/components/business/finance'
import { customers, loans } from '../content/samples'
import { SampleReceipt } from './SampleReceipt'

function Example({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <Card className="flex min-w-0 flex-col items-start gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-accent text-brand-ink">
          {icon}
        </span>
        <h2 className="text-base">{title}</h2>
      </div>
      <p className="mb-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-auto">{children}</div>
    </Card>
  )
}

export function OverlayExamples() {
  const format = useDisplay()
  const loan = loans[0]
  const customer = customers[0]
  const [notes, setNotes] = useState('')
  const [floating, setFloating] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [receipt, setReceipt] = useState(false)
  const [weight, setWeight] = useState(true)
  const [status, setStatus] = useState(true)
  return (
    <>
      <Card className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs text-muted-foreground">
            Sample loan · {loan.reference}
          </p>
          <strong className="text-base">{format.customer(loan.customer)}</strong>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {status && <LoanStatusBadge status={loan.status} />}
          {weight && <WeightDisplay value={String(loan.weight)} />}
          <strong className="text-lg">
            <CurrencyDisplay value={String(loan.amount)} />
          </strong>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Example
          title="Floating panel"
          icon={<PanelsTopLeft size={19} />}
          description="Keep notes open while you work. Drag the title or use the arrow keys to reposition the panel."
        >
          <Button
            variant="outline"
            onClick={() => setFloating(!floating)}
            aria-expanded={floating}
          >
            <NotebookPen size={16} />
            {floating ? 'Close notes' : 'Open notes'}
          </Button>
        </Example>
        <Example
          title="Drawer"
          icon={<PanelRight size={19} />}
          description="Review a customer and loan together in a side panel. Close it to return to the page."
        >
          <Button
            variant="outline"
            onClick={() => setDrawer(true)}
          >
            Review loan
            <ArrowUpRight size={16} />
          </Button>
        </Example>
        <Example
          title="Hover card"
          icon={<ContactRound size={19} />}
          description="Hover over the customer name for a quick preview. You can also tap it or press Enter."
        >
          <HoverCard
            title="Customer details"
            trigger={<Button variant="outline">{format.customer(customer.label)}</Button>}
          >
            <CustomerCard customer={customer} />
          </HoverCard>
        </Example>
        <Example
          title="Menu"
          icon={<List size={19} />}
          description="Choose a loan action with your mouse or use the arrow keys and Enter."
        >
          <Menu
            align="start"
            trigger={
              <Button variant="outline">
                Loan actions
                <ChevronDown size={16} />
              </Button>
            }
            items={[
              {
                label: 'View details',
                icon: <PanelRight size={16} />,
                onSelect: () => setDrawer(true),
              },
              {
                label: 'Open receipt',
                icon: <ReceiptText size={16} />,
                onSelect: () => setReceipt(true),
              },
              {
                label: 'Write notes',
                icon: <NotebookPen size={16} />,
                onSelect: () => setFloating(true),
                disabled: floating,
              },
            ]}
          />
        </Example>
        <Example
          title="Popover"
          icon={<SlidersHorizontal size={19} />}
          description="Choose which details appear in the loan summary above. Changes apply immediately."
        >
          <Popover
            title="Summary fields"
            align="start"
            trigger={
              <Button variant="outline">
                <SlidersHorizontal size={16} />
                Edit summary
              </Button>
            }
          >
            <div className="grid gap-4">
              <Switch
                label="Show weight"
                checked={weight}
                onCheckedChange={setWeight}
              />
              <Switch
                label="Show loan status"
                checked={status}
                onCheckedChange={setStatus}
              />
            </div>
          </Popover>
        </Example>
      </div>
      <FloatingPanel
        title={'Notes · ' + loan.reference}
        open={floating}
        onOpenChange={setFloating}
      >
        <TextareaField
          label="Loan notes"
          placeholder="Type a sample note…"
          rows={5}
          maxLength={500}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          hint={notes.length + ' / 500 · Cleared when you leave this tab'}
        />
      </FloatingPanel>
      <Drawer
        open={drawer}
        onOpenChange={setDrawer}
        title={'Loan details · ' + loan.reference}
        description="Sample record"
      >
        <CustomerCard customer={customer} />
        <div className="mt-5">
          <FinancialSummary
            rows={[
              { label: 'Status', value: <LoanStatusBadge status={loan.status} /> },
              { label: 'Jewellery', value: loan.item },
              { label: 'Weight', value: <WeightDisplay value={String(loan.weight)} /> },
              { label: 'Amount', value: <CurrencyDisplay value={String(loan.amount)} /> },
            ]}
          />
        </div>
        {notes && (
          <p className="mt-3 whitespace-pre-wrap wrap-anywhere rounded-lg bg-muted p-3">
            {notes}
          </p>
        )}
      </Drawer>
      {receipt && (
        <SampleReceipt
          loan={loan}
          close={() => setReceipt(false)}
        />
      )}
    </>
  )
}
