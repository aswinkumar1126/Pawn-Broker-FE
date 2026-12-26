import { appConfig } from './app.config.ts'

const dev = Boolean(appConfig.devServer)

export const contentPolicy = [
  "default-src 'self'",
  // Vite adds an inline script while developing.
  `script-src 'self'${dev ? " 'unsafe-inline'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  `connect-src 'self' https://*.sentry.io${dev ? ' ws://localhost:*' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
].join('; ')

export const printPolicy = contentPolicy.replace(/script-src [^;]+/, "script-src 'none'")

export const allowedPermissions = ['media', 'clipboard-sanitized-write', 'fullscreen']
