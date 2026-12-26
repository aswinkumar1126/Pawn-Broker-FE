import { useState } from 'react'
import { ChevronDown, Lightbulb } from 'lucide-react'
import { useTheme } from '@/theme/use-theme'
import { useGuide } from '../hooks/use-guide'
import './guidance.css'

export function PageGuide() {
  const beginner = useTheme((s) => s.options.experience === 'Beginner')
  const guide = useGuide()
  const [open, setOpen] = useState(true)
  if (!beginner) return null
  return (
    <section
      className="page-guide"
      aria-label="Page guide"
    >
      <button
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Lightbulb size={16} />
        <strong>{guide.purpose}</strong>
        <ChevronDown
          size={15}
          className={open ? 'rotate-180' : ''}
        />
      </button>
      {open && (
        <ol>
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
    </section>
  )
}
