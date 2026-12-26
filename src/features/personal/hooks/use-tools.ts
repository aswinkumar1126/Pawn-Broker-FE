import { usePreference } from '@/app/use-preference'
import { operator } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { togglePrivacy } from '@/features/settings/pages/appearance/hooks/use-display'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import { defaultTools, toolLimit, tools, type Tool } from '../constants/tools'
import { usePayment } from './use-payment'

/** Each employee has their own list, stored under their name on this device. */
export function useTools() {
  const { go } = useTabNavigation()
  const [ids, save] = usePreference<string[]>(
    'tools.' + operator.name.toLowerCase().replace(/\W+/g, '-'),
    defaultTools,
    (value) =>
      Array.isArray(value) &&
      value.length <= toolLimit &&
      new Set(value).size === value.length &&
      value.every((id) => tools.some((tool) => tool.id === id)),
  )
  function run(tool: Tool) {
    if (tool.page) go(tool.page)
    else if (tool.payment) usePayment.setState({ request: { kind: tool.payment } })
    else if (tool.panel) useWorkspace.getState().open(tool.panel)
    else togglePrivacy()
  }
  return {
    ids,
    save,
    run,
    chosen: ids.flatMap((id) => tools.filter((tool) => tool.id === id)),
  }
}
