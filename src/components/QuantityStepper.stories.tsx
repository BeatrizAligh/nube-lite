import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { QuantityStepper } from './QuantityStepper'

const meta = {
  title: 'Base/QuantityStepper',
  component: QuantityStepper,
  args: { value: 1, max: 5, label: 'Cantidad', onChange: () => undefined },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <QuantityStepper {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof QuantityStepper>

export default meta
type Story = StoryObj<typeof meta>

export const Pequeno: Story = { args: { size: 'sm' } }
export const Grande: Story = { args: { size: 'lg' } }
export const EnElLimite: Story = { args: { value: 5, max: 5, size: 'lg' } }
