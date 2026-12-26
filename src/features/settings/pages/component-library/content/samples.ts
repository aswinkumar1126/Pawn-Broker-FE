import type { Customer } from '@/components/business/customer'
import type { SampleLoan } from '../types'

export const customers: Customer[] = [
  {
    id: 'C-104',
    label: 'Ananya Rao',
    phone: '•••• 4812',
    kyc: 'Verified',
    mobileStatus: 'Verified',
  },
  {
    id: 'C-105',
    label: 'Karthik Raj',
    phone: '•••• 3546',
    kyc: 'Pending',
    mobileStatus: 'Pending',
  },
  {
    id: 'C-106',
    label: 'Meera Shah',
    phone: '•••• 6251',
    kyc: 'Verified',
    mobileStatus: 'Verified',
  },
]
export const loans: SampleLoan[] = [
  {
    reference: 'GL-2048',
    customer: 'Ananya Rao',
    item: 'Chain',
    amount: 82500,
    weight: 18.35,
    status: 'Active',
  },
  {
    reference: 'GL-2047',
    customer: 'Karthik Raj',
    item: 'Bangle',
    amount: 120000,
    weight: 25.2,
    status: 'Pending',
  },
  {
    reference: 'GL-2046',
    customer: 'Meera Shah',
    item: 'Ring',
    amount: 45000,
    weight: 9.75,
    status: 'Active',
  },
  {
    reference: 'GL-2045',
    customer: 'Ravi Kumar',
    item: 'Necklace',
    amount: 149000,
    weight: 32.5,
    status: 'Overdue',
  },
  {
    reference: 'GL-2044',
    customer: 'Nisha Das',
    item: 'Ring',
    amount: 31500,
    weight: 7.25,
    status: 'Closed',
  },
  {
    reference: 'GL-2043',
    customer: 'Arjun Roy',
    item: 'Chain',
    amount: 78000,
    weight: 17.125,
    status: 'Active',
  },
]
