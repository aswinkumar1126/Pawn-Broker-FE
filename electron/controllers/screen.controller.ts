import { contentPolicy } from '../config/security.config.ts'
import { screenService } from '../services/screen.service.ts'

export const screenController = {
  async show(request: Request) {
    const response = await screenService.load(
      new URL(request.url),
      request.headers.get('accept') ?? undefined,
    )
    if (!response) return new Response(null, { status: 404 })
    const headers = new Headers(response.headers)
    headers.set('Content-Security-Policy', contentPolicy)
    return new Response(response.body, { status: response.status, headers })
  },
}
