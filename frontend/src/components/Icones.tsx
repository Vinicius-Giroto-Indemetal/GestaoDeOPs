import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement> & { tamanho?: number }

function Icone({ tamanho = 16, children, ...resto }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...resto}
    >
      {children}
    </svg>
  )
}

export const IconeChevron = (p: Props) => (
  <Icone {...p}>
    <path d="m4 6 4 4 4-4" />
  </Icone>
)

export const IconeCheck = (p: Props) => (
  <Icone {...p}>
    <path d="m3.5 8.5 3 3 6-7" />
  </Icone>
)

export const IconeRelogio = (p: Props) => (
  <Icone {...p}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M8 5v3.2l2 1.3" />
  </Icone>
)

export const IconeReticencias = (p: Props) => (
  <Icone {...p} fill="currentColor" stroke="none">
    <circle cx="3.5" cy="8" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="12.5" cy="8" r="1.4" />
  </Icone>
)

export const IconeFechar = (p: Props) => (
  <Icone {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Icone>
)

/** Seta de ordenação: para cima = crescente, para baixo = decrescente. */
export const IconeOrdenacao = ({ direcao, ...p }: Props & { direcao: 'asc' | 'desc' }) => (
  <Icone {...p} tamanho={p.tamanho ?? 12} strokeWidth="2">
    {direcao === 'asc' ? <path d="M8 13V3m-4 4 4-4 4 4" /> : <path d="M8 3v10m-4-4 4 4 4-4" />}
  </Icone>
)
