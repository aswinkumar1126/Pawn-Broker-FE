export const names = [
  'Portfolio',
  'Cash flow',
  'Loan status',
  'Recent loans',
  'Task inbox',
  'Branch comparison',
  'Targets',
  'Approval queue',
] as const
export const metrics = [
  'Loan portfolio',
  'Active loans',
  'Pending approval',
  'Overdue loans',
  'Closed loans',
  'Gold pledged',
  'Disbursed',
  'Collected',
] as const
export const descriptions = {
  Portfolio: 'Choose the figures at the top of your dashboard.',
  'Cash flow': 'Compare disbursements and collections by month.',
  'Loan status': 'See the current breakdown by loan status.',
  'Recent loans': 'Browse the five latest records and export them.',
  'Task inbox': 'Keep open reviews and follow-ups in sight.',
  'Branch comparison': 'Compare all branches over the selected period.',
  Targets: 'Track progress against monthly branch targets.',
  'Approval queue': 'Monitor pending checks and returned applications.',
}
export const spans = [4, 5, 6, 7, 8, 12] as const
export const periods = [3, 6, 12] as const
export const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
export const defaultGoals = { disbursed: 3000000, collected: 2200000 }
