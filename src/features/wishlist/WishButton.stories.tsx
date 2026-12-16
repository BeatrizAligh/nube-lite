import type { Meta, StoryObj } from '@storybook/react-vite'
import { sampleProduct } from '../../stories/fixtures'
import { WishButton } from './WishButton'

const meta = {
  title: 'Favoritos/WishButton',
  component: WishButton,
  args: { product: sampleProduct },
} satisfies Meta<typeof WishButton>

export default meta
type Story = StoryObj<typeof meta>

export const Mediano: Story = {}
export const Grande: Story = { args: { size: 'lg' } }
