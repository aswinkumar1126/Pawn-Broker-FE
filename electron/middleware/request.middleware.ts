import { appConfig } from '../config/app.config.ts'
import type { RequestMiddleware } from '../types/index.ts'

export const handleRequestErrors: RequestMiddleware = (next) => async (request) => {
  try {
    return await next(request)
  } catch (error) {
    console.error(request.method, new URL(request.url).pathname, error)
    return Response.json({ message: 'The desktop app had a problem.' }, { status: 500 })
  }
}

export const requireAppHost: RequestMiddleware = (next) => (request) =>
  new URL(request.url).host === appConfig.host
    ? next(request)
    : new Response(null, { status: 404 })
