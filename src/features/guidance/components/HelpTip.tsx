import { CircleQuestionMark } from 'lucide-react'
import { Popover } from '@/components/ui/popover'
import { useTheme } from '@/theme/use-theme'
import { topics, type Topic } from '../content/topics'

export function HelpTip({ topic, field }: { topic: Topic; field?: boolean }) {
  const visible = useTheme((s) => s.options.contextHelp)
  if (!visible) return null
  const { title, text, ...math }: (typeof topics)[Topic] = topics[topic]
  return (
    <Popover
      title={title}
      trigger={
        <button
          type="button"
          className="help-tip"
          aria-label={field ? 'Explain this field' : 'Explain ' + title.toLowerCase()}
        >
          <CircleQuestionMark size={14} />
        </button>
      }
    >
      <p className="text-sm leading-relaxed">{text}</p>
      {'formula' in math && (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs font-medium">
          {math.formula}
        </p>
      )}
      {'example' in math && (
        <p className="mt-2 text-xs text-muted-foreground">Example: {math.example}</p>
      )}
    </Popover>
  )
}
