import type { Destination } from '@/components/app-shell/navigation'

export type Guide = { purpose: string; steps: string[] }
/** Short instructions for each page. Beginner mode shows them at the top of the page. */
export const guides: Record<Destination | 'customer' | 'record', Guide> = {
  '/masters/companies': {
    purpose: 'Manage the companies in this installation.',
    steps: [
      'Add a unique code and name.',
      'Open a company to see its linked branches.',
      'Deactivate unused companies to keep their history.',
    ],
  },
  '/masters/branches': {
    purpose: 'Manage branches by company.',
    steps: [
      'Select a company to filter the register.',
      'Choose an active company when adding a branch.',
      'The company assignment is permanent.',
    ],
  },
  '/masters/items': {
    purpose: 'Define the collateral you accept.',
    steps: [
      'Add an item name.',
      'Choose grams or pieces carefully. The unit is fixed after saving.',
      'Use display order to arrange items.',
    ],
  },
  '/masters/periods': {
    purpose: 'Set lending terms.',
    steps: [
      'Choose a period name.',
      'Enter a whole number of days.',
      'Use the annual interest rate.',
    ],
  },
  '/masters/ranges': {
    purpose: 'Set how much can be advanced against each collateral line.',
    steps: [
      'Choose an item and a period.',
      'Set the appraisal band and advance percentage.',
      'End dates and upper amounts are excluded.',
    ],
  },
  '/': {
    purpose: 'See how the branch is doing today.',
    steps: [
      'Read the figures at the top.',
      'Open a loan from the list to see its details.',
      'Use the + button in the header to start a transaction.',
    ],
  },
  '/tasks': {
    purpose: 'Work that needs a follow-up from you.',
    steps: [
      'Open a task to read the loan.',
      'Contact the customer or check the application.',
      'Press Complete when it is done.',
    ],
  },
  '/checklist': {
    purpose: 'The jobs to finish each day, from opening to closing.',
    steps: [
      'Count the cash and enter the opening balance.',
      'Work through approvals and collections.',
      'Count the cash again before you close.',
    ],
  },
  '/approvals': {
    purpose: 'Check requests before they go ahead.',
    steps: [
      'Choose the reviewer in Demo profile.',
      'Open a request and compare the details.',
      'Approve it, send it back or reject it with a reason.',
    ],
  },
  '/ledger': {
    purpose: 'Every loan opening and payment request in this branch.',
    steps: [
      'Search or filter to find an entry.',
      'Open a row to see the loan.',
      'Use Export for a copy.',
    ],
  },
  '/customers': {
    purpose: 'Find a customer.',
    steps: [
      'Type a name, customer ID or the last digits of the phone number.',
      'Select the customer name to open the full profile.',
      'Star the customers you see often.',
    ],
  },
  record: {
    purpose: 'One loan with its packet, notes and activity.',
    steps: [
      'Check the packet number and net weight.',
      'Read the notes before you call the customer.',
      'Open the customer profile to take a payment.',
    ],
  },
  customer: {
    purpose: 'Everything about one customer in one place.',
    steps: [
      'Read the alerts first. They show what needs attention.',
      'Use the tabs to see loans, jewellery, payments and documents.',
      'Use the action buttons to take a payment or plan a follow-up.',
    ],
  },
  '/loans/new': {
    purpose: 'Prepare a loan against gold jewellery.',
    steps: [
      'Choose the customer and the loan date.',
      'Weigh the jewellery. Enter the gross weight and the deduction.',
      'Enter the loan amount and submit it for approval.',
    ],
  },
  '/loans': {
    purpose: 'All loans in this branch.',
    steps: [
      'Search by loan ID, customer or packet.',
      'Open a row to see the loan.',
      'Use Export for a report.',
    ],
  },
  '/loans/active': {
    purpose: 'Loans that are running and up to date.',
    steps: ['Search for a loan.', 'Open a row to see the loan.'],
  },
  '/loans/pending': {
    purpose: 'Loans that wait for approval.',
    steps: ['Open a row to see the application.', 'Go to Approval desk to decide.'],
  },
  '/loans/overdue': {
    purpose: 'Loans with payments that are late.',
    steps: [
      'Open a row to find the customer.',
      'Call the customer and plan a follow-up.',
    ],
  },
  '/appearance': {
    purpose: 'Change how the app looks and which tools it shows.',
    steps: ['Choose a category.', 'Change a setting. It is saved right away.'],
  },
  '/printers': {
    purpose: 'Design receipts and labels, and choose the printer.',
    steps: ['Choose a template.', 'Adjust it on the paper.', 'Print a test page.'],
  },
  '/components': {
    purpose: 'Examples of the building blocks, for developers.',
    steps: ['You do not need this page for daily work.'],
  },
}
