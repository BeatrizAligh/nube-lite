interface IsotypeProps {
  className?: string
  title?: string
}

/** "Nube en fuga": nube de dos lóbulos con tres estelas de movimiento. */
export function Isotype({ className, title }: IsotypeProps) {
  return (
    <svg
      viewBox="0 0 72 44"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      fill="currentColor"
    >
      {title ? <title>{title}</title> : null}
      <circle cx="50" cy="20" r="20" />
      <circle cx="30" cy="26" r="14" />
      <rect x="18" y="22" width="52" height="18" rx="9" />
      <rect x="4" y="16" width="22" height="5" rx="2.5" />
      <rect x="0" y="25" width="30" height="5" rx="2.5" />
      <rect x="8" y="33" width="24" height="5" rx="2.5" />
    </svg>
  )
}
