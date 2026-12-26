export function trustedOrigin(origin: URL) {
  if (window.location.protocol === 'app:') {
    return (
      Boolean(window.desktop) &&
      window.isSecureContext &&
      window.location.host === 'pawn' &&
      origin.protocol === 'app:' &&
      origin.host === 'pawn' &&
      (origin.pathname === '/api' || origin.pathname.startsWith('/api/'))
    )
  }
  return [origin, window.location].every(
    (url) =>
      url.protocol === 'https:' ||
      (url.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)),
  )
}
