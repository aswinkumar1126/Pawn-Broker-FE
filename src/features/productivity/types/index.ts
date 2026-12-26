export type Tool = 'calculator' | 'recent' | 'split' | 'lock'
export type LockState = {
  salt: string
  verifier: string
  minutes: number
  locked: boolean
  last: number
}
export type Operation =
  'Add' | 'Subtract' | 'Multiply' | 'Divide' | 'Simple interest' | 'Percentage'
