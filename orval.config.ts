import { defineConfig } from 'orval'
import { loadEnv } from 'vite'
const env = loadEnv('development', process.cwd(), 'OPENAPI_')
export default defineConfig({
  pawn: {
    input: env.OPENAPI_INPUT || './openapi.json',
    output: {
      target: 'src/api/generated/pawn.ts',
      client: 'react-query',
      httpClient: 'axios',
      override: { mutator: { path: './src/api/client.ts', name: 'request' } },
    },
  },
})
