import { CartView } from '../features/cart/CartView'

export function CartPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-0 pt-10 pb-20 sm:px-6">
      <div className="flex flex-1 flex-col rounded-[40px] bg-superficie py-6 shadow-[0_18px_50px_rgba(16,26,56,0.06)]">
        <CartView />
      </div>
    </section>
  )
}
