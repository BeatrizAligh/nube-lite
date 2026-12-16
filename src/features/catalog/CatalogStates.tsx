import { Bruma } from '../../components/Bruma'
import { Isotype } from '../../components/Isotype'

export function CatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando productos"
      className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} aria-hidden="true">
          <div className="relative aspect-square overflow-hidden rounded-[40px] bg-[#eef0f6]">
            <span className="absolute inset-y-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
          </div>
          <div className="mt-5 h-4 w-3/4 rounded-full bg-[#eef0f6]" />
          <div className="mt-3 h-6 w-1/2 rounded-full bg-[#e3e6f0]" />
        </div>
      ))}
    </div>
  )
}

interface ActionProps {
  title: string
  description: string
  actionLabel: string
  onAction: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: ActionProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <Bruma still pose="explora" className="w-44" />
      <h3 className="mt-2 text-3xl">{title}</h3>
      <p className="max-w-sm text-gris">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-3 rounded-full bg-tinte px-6 py-3 font-semibold transition-colors hover:bg-[#dce3ff]"
      >
        {actionLabel}
      </button>
    </div>
  )
}

export function ErrorState({ title, description, actionLabel, onAction }: ActionProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
      <Isotype className="h-16 w-28 animate-drift text-[#d5d9e6]" />
      <h3 className="mt-2 text-3xl">{title}</h3>
      <p className="max-w-sm text-gris">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-3 rounded-full bg-cobalto px-6 py-3 font-semibold text-white shadow-[0_10px_24px_rgba(36,71,238,0.35)] transition-transform hover:-translate-y-0.5"
      >
        {actionLabel}
      </button>
    </div>
  )
}
