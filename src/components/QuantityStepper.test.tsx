import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { QuantityStepper } from './QuantityStepper'

function Harness({ max }: { max: number }) {
  const [value, setValue] = useState(1)
  return <QuantityStepper value={value} max={max} onChange={setValue} label="Cantidad" />
}

describe('QuantityStepper (componente)', () => {
  it('nunca baja de 1 ni supera el stock', async () => {
    const user = userEvent.setup()
    render(<Harness max={2} />)
    const less = screen.getByRole('button', { name: 'Quitar una unidad' })
    const more = screen.getByRole('button', { name: 'Agregar una unidad' })
    expect(less).toBeDisabled()
    await user.click(more)
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(more).toBeDisabled()
  })
})
