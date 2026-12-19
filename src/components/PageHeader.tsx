import type { ReactNode } from 'react'

interface Props {
  title: string
  subtitle: ReactNode
  aside?: ReactNode
}

/** Encabezado común de las pantallas. */
export default function PageHeader({ title, subtitle, aside }: Props) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-base text-neutral-400">{subtitle}</p>
      </div>
      {aside}
    </header>
  )
}
