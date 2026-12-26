import { apiService } from '../services/api.service.ts'

export const apiController = {
  async forward(request: Request) {
    if (!apiService.isConfigured()) {
      return Response.json(
        { message: 'No server is set in desktop.config.json.' },
        { status: 503 },
      )
    }
    const { pathname, search } = new URL(request.url)
    try {
      return await apiService.send(request, pathname.slice('/api'.length) + search)
    } catch {
      return Response.json({ message: 'Could not reach the server.' }, { status: 502 })
    }
  },
}
