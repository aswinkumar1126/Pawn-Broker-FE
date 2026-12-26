import type { Meta, StoryObj } from '@storybook/react-vite'
import { MetricCard } from './metric-card'
const meta = {
  component: MetricCard,
  title: 'Dashboard/Metric card',
  args: { label: 'Active loans', value: 136, history: [91, 103, 102, 126, 119, 136] },
} satisfies Meta<typeof MetricCard>
export default meta
export const Light: StoryObj<typeof meta> = {}
export const Dark: StoryObj<typeof meta> = {
  decorators: [
    (Story) => (
      <div className="dark bg-background p-6">
        <Story />
      </div>
    ),
  ],
}
