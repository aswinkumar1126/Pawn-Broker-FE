const dsn = import.meta.env.VITE_SENTRY_DSN
if (import.meta.env.PROD && dsn) {
  void import('@sentry/react').then(({ init }) =>
    init({
      dsn,
      maxBreadcrumbs: 0,
      beforeSend(event) {
        delete event.request
        delete event.user
        return event
      },
    }),
  )
}
