import { useGuide } from '../hooks/use-guide'

export function PageHelp() {
  const guide = useGuide()
  return (
    <>
      <p className="text-sm">{guide.purpose}</p>
      <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm">
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        Select the question mark beside a figure or field to see what it means.
      </p>
    </>
  )
}
