import { branches } from '@/app/demo'

export const branchOptions = branches.map((branch) => ({
  id: String(branch.index),
  label: branch.name,
  loans: branch.loans,
}))
export const employees = [
  'Arun Kumar',
  'Nila Devi',
  'Hari Raj',
  'Asha Mani',
  'Vijay Anand',
  'Divya Ravi',
  'Anil Rao',
  'Sanjay Das',
  'Mira Sen',
  'Priya Nair',
].map((label, index) => ({ label, id: 'EMP-' + (index + 1) }))
