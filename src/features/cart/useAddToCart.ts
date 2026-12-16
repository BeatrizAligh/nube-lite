import { toast } from 'sonner'
import type { Product } from '../../api/types'
import { useCartStore } from './cartStore'
import { useFlyStore } from './flyStore'

/** Agrega al carrito, lanza el vuelo del producto y muestra el aviso. */
export function useAddToCart() {
  const add = useCartStore((state) => state.add)
  const open = useCartStore((state) => state.open)
  const launch = useFlyStore((state) => state.launch)

  return (product: Product, quantity: number, imageElement: Element | null) => {
    const current = useCartStore.getState().items.find((item) => item.id === product.id)
    if (current && current.quantity >= product.stock) {
      toast.error('Ya tienes todas las unidades disponibles en tu nube.')
      return false
    }
    launch(product.thumbnail, imageElement)
    add(product, quantity)
    toast.success('Agregado al carrito', {
      description: `${quantity} × ${product.title}`,
      action: { label: 'Ver tu nube', onClick: open },
    })
    return true
  }
}
