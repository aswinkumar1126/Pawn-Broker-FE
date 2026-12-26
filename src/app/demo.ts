import type { Customer } from '@/components/business/customer'
import type { LoanStatus } from '@/components/business/finance'

export type JewelleryDetail = {
  item: string
  quantity: number
  purity: string
  /** Net weight of the entire line in grams. */
  weight: number
}

export type PrintRow = Record<string, string | number | boolean | null>

export type Loan = {
  printTables?: Record<string, PrintRow[]>
  printValues?: Record<string, string>
  jewellery?: JewelleryDetail[]
  reference: string
  customer: Customer
  packet: string
  amount: number
  item: string
  weight: number
  purity: string
  status: LoanStatus
}

const names = [
  [
    'Ananya Rao',
    'Karthik Raj',
    'Meera Shah',
    'Ravi Kumar',
    'Nisha Das',
    'Arjun Roy',
    'Divya Mani',
    'Sanjay Nair',
    'Priya Raman',
    'Vijay Anand',
    'Lakshmi Iyer',
    'Asha Patel',
  ],
  [
    'Kavya Ravi',
    'Rohan Das',
    'Geetha Nair',
    'Kiran Babu',
    'Amala Raj',
    'Veena Mani',
    'Anil Shah',
    'Mira Kumar',
    'Pooja Rao',
    'Deepak Siva',
    'Ramesh Iyer',
  ],
  [
    'Riya Kapoor',
    'Aditya Sen',
    'Leela Raj',
    'Sara Roy',
    'Amit Kumar',
    'Anjali Rao',
    'Kishore Bala',
    'Sita Menon',
    'Naveen Das',
    'Neha Sharma',
  ],
]

const statuses: LoanStatus[] = [
  'Active',
  'Pending',
  'Active',
  'Overdue',
  'Closed',
  'Active',
  'Active',
  'Closed',
  'Active',
  'Overdue',
  'Pending',
  'Active',
]

const amounts = [
  82500, 120000, 45000, 149000, 31500, 78000, 104000, 89000, 66500, 94500, 28000, 50000,
]
const items = ['Chain', 'Bangle', 'Ring', 'Necklace']
const mobileStatuses = [
  'Verified',
  'Verified',
  'Pending',
  'Verified',
  'Failed',
  'Unverified',
] as const
const weights = [18.35, 25.2, 9.75, 32.5, 7.25, 17.125, 24, 19.75, 14.5, 21, 6, 11.5]

// Synthetic fixtures only. No business limits or interest calculations are implied.
function makeBranch(name: string, index: number) {
  const offset = index * 100
  const loans = names[index].map((label, i): Loan => ({
    reference: 'GL-' + (2048 + offset - i),
    packet: 'PK-' + (680 + offset - i),
    customer: {
      id: 'C-' + (104 + offset + i),
      label,
      phone: '•••• ' + (4812 + offset + i * 97),
      mobileStatus: mobileStatuses[i % mobileStatuses.length],
      kyc: statuses[i] === 'Pending' ? 'Pending' : 'Verified',
    },
    amount: amounts[i] + index * 1250,
    weight: weights[i] + index,
    printTables: {
      Payments: [
        { method: 'Cash', reference: 'CS-' + (800 + i), amount: 1000 },
        {
          method: 'Transfer',
          reference: 'TX-' + (1000 + i),
          amount: amounts[i] + index * 1250 - 1000,
        },
      ],
    },
    jewellery:
      i === 1
        ? [
            { item: 'Bangle', quantity: 2, purity: '18K', weight: 16 + index },
            { item: 'Chain', quantity: 1, purity: '18K', weight: 6.2 },
            { item: 'Ring', quantity: 1, purity: '18K', weight: 3 },
          ]
        : i === 3
          ? Array.from({ length: 32 }, (_, line) => ({
              item: items[line % items.length],
              quantity: 1,
              purity: '22K',
              weight: line === 0 ? 1.5 + index : 1,
            }))
          : undefined,
    item: items[i % items.length],
    purity: i % 3 === 1 ? '18K' : '22K',
    status: statuses[i],
  }))
  const alerts = loans.filter(
    (loan) => loan.status === 'Pending' || loan.status === 'Overdue',
  )
  return {
    name,
    costId: ['TN01', 'AN02', 'AD03'][index],
    loans,
    customers: loans.map((loan) => loan.customer),
    alerts,
    index,
  }
}

export const branches = ['T. Nagar', 'Anna Nagar', 'Adyar'].map(makeBranch)
export type Branch = (typeof branches)[number]
export const operator = { name: 'Arun Kumar', initials: 'AK', role: 'Branch manager' }
export const rupees = (amount: number) => '₹' + amount.toLocaleString('en-IN')
