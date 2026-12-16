import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CatalogSkeleton, EmptyState, ErrorState } from './CatalogStates'

const meta = {
  title: 'Catálogo/Estados',
  component: EmptyState,
  args: {
    title: 'No encontramos “zapatos de nube”',
    description: 'Prueba con otra palabra o quita los filtros.',
    actionLabel: 'Limpiar filtros',
    onAction: fn(),
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Vacio: Story = {}
export const ConError: Story = {
  args: {
    title: 'Algo se nubló',
    description: 'No pudimos cargar los productos.',
    actionLabel: 'Reintentar',
  },
  render: (args) => <ErrorState {...args} />,
}
export const Cargando: Story = { render: () => <CatalogSkeleton /> }
