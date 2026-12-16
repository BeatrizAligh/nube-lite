import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination } from './Pagination'

const meta = {
  title: 'Catálogo/Pagination',
  component: Pagination,
  args: { page: 1, pages: 17, onChange: () => undefined },
  render: function Render(args) {
    const [page, setPage] = useState(args.page)
    return <Pagination {...args} page={page} onChange={setPage} />
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Inicio: Story = {}
export const EnMedio: Story = { args: { page: 8 } }
