import { weightUnit } from '@/lib/weight'
import { WeightInput } from '../form/fields'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Decimal from 'decimal.js'
import { Button } from './button'
export default { title: 'Examples/Weight' }
const grams = z
  .string()
  .regex(/^\d+(\.\d+)?$/, 'Enter grams as a positive number or zero.')
const schema = z.object({ first: grams, second: grams })
export function Weight() {
  const [total, setTotal] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { first: '0.1', second: '0.2' },
  })
  return (
    <form
      className="grid max-w-xs gap-4"
      onChange={() => setTotal('')}
      onSubmit={handleSubmit(({ first, second }) =>
        setTotal(new Decimal(first).plus(second).toString()),
      )}
    >
      {(['first', 'second'] as const).map((field) => (
        <WeightInput
          key={field}
          label={`Weight of ${field} item`}
          {...register(field)}
          error={errors[field]?.message}
        />
      ))}
      <Button type="submit">Add weights</Button>
      <output>{total && total + ' ' + weightUnit}</output>
    </form>
  )
}
