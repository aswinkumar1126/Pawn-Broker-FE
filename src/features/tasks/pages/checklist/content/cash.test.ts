import { expect, it } from 'vitest'
import { cashResult } from './cash'

const day = {
  date: '2026-12-25',
  done: [],
  opening: '50000',
  received: '20000.10',
  paid: '8000',
  closing: '61500',
  remark: '',
}
it('compares the closing count with the cash that should be there', () => {
  expect(cashResult(day)).toEqual({ expected: 62000.1, difference: -500.1 })
  expect(cashResult({ ...day, received: '', paid: '', closing: '50000' })).toEqual({
    expected: 50000,
    difference: 0,
  })
})
it('waits for valid amounts', () => {
  expect(cashResult({ ...day, opening: '' })).toEqual({})
  expect(cashResult({ ...day, closing: '12.345' })).toEqual({
    expected: 62000.1,
    difference: undefined,
  })
})
