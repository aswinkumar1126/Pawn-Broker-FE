/** Plain explanations shown by the help buttons beside fields and figures. */
export const topics = {
  outstanding: {
    title: 'Outstanding balance',
    text: 'The total this customer still owes today on all open loans.',
    formula: 'Principal left + interest due',
    example: '₹72,500 + ₹1,087.50 = ₹73,587.50',
  },
  principal: {
    title: 'Principal left',
    text: 'The loan amount after taking away every part repayment. Interest payments do not reduce it.',
    formula: 'Loan amount − part repayments',
    example: '₹82,500 − ₹10,000 = ₹72,500',
  },
  interest: {
    title: 'Interest due',
    text: 'Interest for the full months that have passed, less the interest already paid. The demo uses a sample rate of 1.5% a month, simple interest.',
    formula: 'Principal × rate × months − interest paid',
    example: '₹1,00,000 × 1.5% × 2 − ₹1,500 = ₹1,500',
  },
  weight: {
    title: 'Net weight',
    text: 'The weight of the gold alone. Stones, beads and thread are deducted.',
    formula: 'Gross weight − deduction',
    example: '19.500 gm − 1.150 gm = 18.350 gm',
  },
  purity: {
    title: 'Purity',
    text: 'How much of the metal is pure gold, counted out of 24 parts. 22K means 22 of the 24 parts are gold.',
    formula: 'Karat ÷ 24 × 100',
    example: '22 ÷ 24 × 100 = 91.6%',
  },
  maturity: {
    title: 'Maturity date',
    text: 'The date the loan ends. By this date the customer redeems the jewellery or renews the loan.',
    formula: 'Loan date + loan term',
    example: '08-01-2026 + 12 months = 08-01-2027',
  },
  kyc: {
    title: 'KYC status',
    text: 'Know Your Customer. It shows whether the identity and address documents were checked.',
  },
  loanAmount: {
    title: 'Loan amount',
    text: 'The money given to the customer against the jewellery. This becomes the principal of the loan.',
  },
  rate: {
    title: 'Interest rate',
    text: 'The percentage charged on the principal for each month.',
    formula: 'Principal × rate ÷ 100',
    example: '₹82,500 × 1.5 ÷ 100 = ₹1,237.50 a month',
  },
  gross: {
    title: 'Gross weight',
    text: 'The full weight on the scale, with stones and everything attached.',
  },
  deduction: {
    title: 'Deduction',
    text: 'The weight of stones, beads or thread that is not gold. Enter 0 when there is nothing to take away.',
  },
  paymentMode: {
    title: 'Payment mode',
    text: 'How the money moves. UPI and bank transfers also need the transaction reference, so the payment can be found later.',
  },
  'Interest payment': {
    title: 'Interest payment',
    text: 'The customer pays the interest and keeps the loan. The principal stays the same.',
  },
  Repayment: {
    title: 'Partial repayment',
    text: 'The customer pays back part of the principal. Later interest is charged on the smaller principal.',
    formula: 'Principal left − amount paid',
    example: '₹72,500 − ₹20,000 = ₹52,500',
  },
  Redemption: {
    title: 'Redemption',
    text: 'The customer pays everything that is due and takes the jewellery back. The loan then closes.',
    formula: 'Principal left + interest due',
    example: '₹72,500 + ₹1,087.50 = ₹73,587.50',
  },
  Renewal: {
    title: 'Renewal',
    text: 'The customer pays the interest due and continues the loan for a new term with the same jewellery.',
  },
  commitment: {
    title: 'Commitment',
    text: 'A promise from the customer to pay by a date. If the date passes and it is not marked done, the profile shows an alert.',
  },
  difference: {
    title: 'Cash difference',
    text: 'Compares the cash you counted with the cash that should be in the drawer. Zero means it matches.',
    formula: 'Closing count − (opening + received − paid out)',
    example: '₹61,500 − (₹50,000 + ₹20,000 − ₹8,000) = −₹500',
  },
} satisfies Record<
  string,
  { title: string; text: string; formula?: string; example?: string }
>
export type Topic = keyof typeof topics
