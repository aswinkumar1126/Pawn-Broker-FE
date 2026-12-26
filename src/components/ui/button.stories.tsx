import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './button'
const meta = {
  component: Button,
  title: 'UI/Button',
  args: { children: 'Review loan' },
} satisfies Meta<typeof Button>
export default meta
export const Primary: StoryObj<typeof meta> = {}
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }
export const Outline: StoryObj<typeof meta> = { args: { variant: 'outline' } }
export const Secondary: StoryObj<typeof meta> = { args: { variant: 'secondary' } }
