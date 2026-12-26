import {
  LayoutDashboard,
  Users,
  HandCoins,
  Wallet,
  Cog,
  ChartColumn,
  Package,
} from 'lucide-react'
export const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Customers', icon: Users },
  { name: 'Loans', icon: HandCoins },
  { name: 'Payments', icon: Wallet },
  { name: 'Inventory', icon: Package },
  { name: 'Reports', icon: ChartColumn },
  { name: 'Settings', icon: Cog },
]

export const loans = [
  { name: 'Ananya Rao', reference: 'GL-2048', amount: 82500, status: 'Active' },
  { name: 'Karthik Raj', reference: 'GL-2047', amount: 120000, status: 'Pending' },
  { name: 'Meera Shah', reference: 'GL-2046', amount: 45000, status: 'Active' },
]

export type SampleEntry = {
  reference: string
  name: string
  amount: number
  total?: boolean
}
export const entries: SampleEntry[] = [
  { reference: '2048', name: 'Ananya Rao', amount: 82500 },
  { reference: '2047', name: 'Karthik Raj', amount: 120000 },
  { reference: '2046', name: 'Meera Shah', amount: -4500 },
  { reference: '', name: 'Subtotal', amount: 198000, total: true },
  { reference: '2045', name: 'Ravi Kumar', amount: 149000 },
  { reference: '2044', name: 'Nisha Das', amount: -1500 },
  { reference: '2043', name: 'Arjun Roy', amount: 78000 },
  { reference: '2042', name: 'Divya Mani', amount: 104000 },
  { reference: 'Total', name: 'All entries', amount: 527500, total: true },
]
