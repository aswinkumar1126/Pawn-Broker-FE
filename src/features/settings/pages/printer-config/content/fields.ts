import { companyDetails } from '@/app/company'
import { operator, type Branch, type Loan } from '@/app/demo'
import { weightUnit } from '@/lib/weight'
import { formatAmount } from '@/components/business/format'
import type { Fields, ReceiptType } from '../types'

export function printFields(
  loan: Loan,
  branch: Branch,
  date = new Date(),
  receiptType: ReceiptType = 'Both',
  overrides: Record<string, string> = {},
): Fields {
  const jewelleryRows = loan.jewellery ?? [
    { item: loan.item, quantity: 1, purity: loan.purity, weight: loan.weight },
  ]
  return {
    inputs: { ...loan.printValues, ...overrides },
    'KYC status': loan.customer.kyc,
    'Mobile status': loan.customer.mobileStatus ?? '',
    'Jewellery rows': String(jewelleryRows.length),
    'Total pieces': String(jewelleryRows.reduce((sum, row) => sum + row.quantity, 0)),
    'Receipt type': receiptType,
    Company: companyDetails.name,
    Branch: branch.name,
    'Cost ID': branch.costId,
    jewelleryRows,
    tables: loan.printTables ?? {},
    'Loan number': loan.reference,
    Customer: loan.customer.label,
    'Customer ID': loan.customer.id,
    Mobile: loan.customer.phone,
    Packet: loan.packet,
    Jewellery: loan.item,
    Purity: loan.purity,
    Weight: loan.weight.toFixed(3) + ' ' + weightUnit,
    Amount: formatAmount(String(loan.amount)),
    Status: loan.status,
    'Printed on': date
      .toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' })
      .replaceAll('/', '-'),
    Operator: operator.name,
  }
}
