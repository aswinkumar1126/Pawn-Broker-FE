export const operators = [
  'contains',
  'equals',
  'not equal',
  'starts with',
  'greater than',
  'at least',
  'less than',
  'at most',
  'empty',
  'not empty',
] as const
export const operations = ['+', '−', '×', '÷', '% of'] as const
export const tones = ['Brand', 'Positive', 'Attention', 'Negative'] as const
export const reviews = ['Pending', 'Reviewed', 'Flagged'] as const
export const controlId = 'grid-tools'
export const noteId = 'grid-note'
export const reviewId = 'grid-review'
export const emptyGroup = { join: 'AND' as const, items: [] }
