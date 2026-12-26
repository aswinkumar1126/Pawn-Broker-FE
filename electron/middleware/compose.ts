// The first middleware listed runs first.
export function compose<Handler>(
  handler: Handler,
  ...middleware: ((next: Handler) => Handler)[]
) {
  return middleware.reduceRight((next, wrap) => wrap(next), handler)
}
