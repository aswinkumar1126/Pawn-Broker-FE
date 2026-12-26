import { z } from 'zod'
import { baseRow } from '../../../content/model'
export const schema = baseRow.extend({
  code: z.string(),
  name: z.string(),
  companyId: z.string(),
})
