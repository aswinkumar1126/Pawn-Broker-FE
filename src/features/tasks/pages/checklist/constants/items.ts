export const groups = [
  {
    name: 'Opening',
    items: [
      { id: 'opening', label: 'Count the cash and enter the opening balance' },
      { id: 'printer', label: 'Check the printer and receipt paper' },
      { id: 'vault', label: 'Check the vault seal and packet count' },
    ],
  },
  {
    name: 'During the day',
    items: [
      { id: 'approvals', label: 'Clear the pending approvals' },
      { id: 'collections', label: 'Call customers with overdue loans' },
      { id: 'followups', label: 'Complete the follow-ups due today' },
    ],
  },
  {
    name: 'Closing',
    items: [
      { id: 'closing', label: 'Count the cash and match the closing balance' },
      { id: 'packets', label: 'Return all jewellery packets to the vault' },
      { id: 'lock', label: 'Review the ledger and lock the app' },
    ],
  },
] as const
export type ItemId = (typeof groups)[number]['items'][number]['id']
export const total = groups.reduce((sum, group) => sum + group.items.length, 0)
