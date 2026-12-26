import { VisibilityRules } from './VisibilityRules'
import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyCenter,
  Copy,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Editor } from '../hooks/use-editor'
const modes = {
  left: AlignHorizontalJustifyStart,
  center: AlignHorizontalJustifyCenter,
  right: AlignHorizontalJustifyEnd,
  top: AlignVerticalJustifyStart,
  middle: AlignVerticalJustifyCenter,
  bottom: AlignVerticalJustifyEnd,
}
export function MultiSelection({ editor }: { editor: Editor }) {
  const linked = editor.movable.some((item) => item.after)
  return (
    <div>
      <h2>{editor.selected.length} selected</h2>
      {editor.selectedGroup ? (
        <div className="mb-4">
          <strong className="mb-2 block truncate text-sm">
            {editor.selectedGroup.name}
          </strong>
          <VisibilityRules
            editor={editor}
            target={editor.selectedGroup}
          />
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => editor.ungroup(editor.selectedGroup!)}
          >
            Ungroup
          </Button>
        </div>
      ) : editor.selected.some((item) => item.locked || item.groupId) ? (
        <p className="mb-3 text-xs text-muted-foreground">
          Unlock or ungroup these elements before creating a new group.
        </p>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="mb-3 w-full"
          onClick={editor.createGroup}
        >
          Create group
        </Button>
      )}
      <p className="mb-3 text-xs text-muted-foreground">
        Align visible, unlocked elements within the selection.
      </p>
      <div className="grid grid-cols-3 gap-1">
        {Object.entries(modes).map(([name, Icon]) => (
          <Button
            key={name}
            variant="outline"
            size="sm"
            title={'Align ' + name}
            aria-label={'Align ' + name}
            disabled={
              editor.movable.length < 2 ||
              (linked && ['top', 'middle', 'bottom'].includes(name))
            }
            onClick={() => editor.align(name as keyof typeof modes)}
          >
            <Icon size={16} />
          </Button>
        ))}
      </div>
      {linked && (
        <p className="mt-2 text-xs text-muted-foreground">
          Switch linked elements to fixed Y to align vertically.
        </p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-1">
        <Button
          variant="outline"
          size="sm"
          disabled={!editor.movable.length}
          onClick={editor.duplicate}
        >
          <Copy size={14} />
          Copy
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!editor.editable.length}
          onClick={editor.remove}
        >
          <Trash2 size={14} />
          Delete
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!editor.editable.length}
          onClick={() => editor.hide(true)}
        >
          <EyeOff size={14} />
          Hide
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!editor.editable.length}
          onClick={() => editor.hide(false)}
        >
          <Eye size={14} />
          Show
        </Button>
      </div>
      <Button
        className="mt-3 w-full"
        size="sm"
        variant="ghost"
        onClick={() => editor.select('')}
      >
        Clear selection
      </Button>
    </div>
  )
}
