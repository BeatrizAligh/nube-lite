import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bruma } from './Bruma'

const meta = {
  title: 'Marca/Bruma',
  component: Bruma,
  args: { pose: 'saludo', className: 'w-72' },
} satisfies Meta<typeof Bruma>

export default meta
type Story = StoryObj<typeof meta>

export const Modelo3D: Story = {}
export const Ilustracion: Story = { args: { still: true } }
export const Celebra: Story = { args: { pose: 'celebra' } }
