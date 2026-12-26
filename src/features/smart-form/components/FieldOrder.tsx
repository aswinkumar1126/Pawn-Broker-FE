import { ArrowUp, ArrowDown } from 'lucide-react'
import { Drawer } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'

export function FieldOrder<K extends string>({
  fields,
  order,
  change,
  close,
}: {
  fields: Record<K, { section: string; label: string }>
  order: K[]
  change: (next: K[]) => void
  close: () => void
}) {
  return (
    <Drawer
      open
      onOpenChange={(v) => {
        if (!v) close()
      }}
      title="Field order"
      description="Move fields within each section. This layout is remembered on this device."
    >
      {[...new Set((Object.keys(fields) as K[]).map((k) => fields[k].section))].map(
        (section) => {
          const list = order.filter((k) => fields[k].section === section)
          return (
            <section
              key={section}
              className="mb-5"
            >
              <h3 className="mb-2 font-semibold text-sm">{section}</h3>
              {list.map((key, i) => (
                <div
                  className="flex items-center gap-1 border-b border-border py-1 text-sm"
                  key={key}
                >
                  <span className="mr-auto">{fields[key].label}</span>
                  {[-1, 1].map((delta) => (
                    <Button
                      key={delta}
                      size="icon"
                      variant="ghost"
                      disabled={!list[i + delta]}
                      aria-label={
                        'Move ' + fields[key].label + (delta === 1 ? ' down' : ' up')
                      }
                      onClick={() =>
                        change(
                          order.map((k) =>
                            k === key ? list[i + delta] : k === list[i + delta] ? key : k,
                          ),
                        )
                      }
                    >
                      {delta === 1 ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
                    </Button>
                  ))}
                </div>
              ))}
            </section>
          )
        },
      )}
      <Button
        variant="outline"
        onClick={() => change(Object.keys(fields) as K[])}
      >
        Restore order
      </Button>
    </Drawer>
  )
}
