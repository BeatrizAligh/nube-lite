import type { Meta, StoryObj } from '@storybook/react-vite'
import { sampleProduct } from '../../stories/fixtures'
import { ProductCard } from './ProductCard'

const meta = {
  title: 'Catálogo/ProductCard',
  component: ProductCard,
  args: { product: sampleProduct, index: 0 },
  decorators: [
    (Story) => (
      <div className="max-w-[300px] pt-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProductCard>

export default meta
type Story = StoryObj<typeof meta>

export const ConDescuento: Story = {}
export const SinDescuento: Story = {
  args: { product: { ...sampleProduct, id: 9002, discountPercentage: 0 }, index: 1 },
}
export const PrecioLargo: Story = {
  args: { product: { ...sampleProduct, id: 9003, price: 30917.19, title: 'Durango SXT RWD' } },
}
