const mask = '__-__-____'

function nextSlot(index: number) {
  return mask[index] === '-' ? index + 1 : index
}

// Keep each digit in its own slot so changing the day never shifts the month or year.
export function editDate(
  previous: string,
  raw: string,
  caret: number,
  event: InputEvent,
) {
  const deleting = event.inputType?.startsWith('delete')
  if (!raw) return { text: '', cursor: 0 }

  const inserted = deleting ? '' : (event.data ?? raw)
  const digits = inserted.replace(/\D/g, '')
  const slots = (previous || mask).split('')
  let start = Math.max(0, caret - inserted.length)
  let end = previous.length - (raw.length - caret)

  if (!deleting && !digits) {
    return { text: previous, cursor: nextSlot(start) }
  }
  if (deleting && end === start + 1 && mask[start] === '-') {
    if (event.inputType === 'deleteContentBackward') start--
    else end++
  }

  for (let i = start; i < end; i++) {
    slots[i] = mask[i]
  }
  let cursor = nextSlot(start)
  for (const digit of digits) {
    if (cursor >= mask.length) break
    slots[cursor] = digit
    cursor = nextSlot(cursor + 1)
  }
  const text = slots.join('')
  return text === mask ? { text: '', cursor: 0 } : { text, cursor }
}
