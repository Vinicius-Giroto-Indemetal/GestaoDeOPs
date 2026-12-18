import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconeReticencias } from './Icones'

/**
 * Menu "⋯" da linha da fila. Abre num portal com posição fixa para não ser cortado pela
 * rolagem da tabela; a remoção pede confirmação em quem usa.
 */
export default function MenuAcoes({ numeroOp, onRemover }: { numeroOp: number; onRemover: () => void }) {
  const botao = useRef<HTMLButtonElement>(null)
  const [posicao, setPosicao] = useState<{ top: number; right: number } | null>(null)

  useEffect(() => {
    if (!posicao) return
    const fechar = () => setPosicao(null)
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPosicao(null)
        botao.current?.focus()
      }
    }
    const aoClicar = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.menu-flutuante, .botao-icone--menu')) fechar()
    }
    document.addEventListener('keydown', aoTeclar)
    document.addEventListener('mousedown', aoClicar)
    window.addEventListener('scroll', fechar, true)
    window.addEventListener('resize', fechar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.removeEventListener('mousedown', aoClicar)
      window.removeEventListener('scroll', fechar, true)
      window.removeEventListener('resize', fechar)
    }
  }, [posicao])

  function alternar() {
    if (posicao) return setPosicao(null)
    const caixa = botao.current!.getBoundingClientRect()
    setPosicao({ top: caixa.bottom + 4, right: window.innerWidth - caixa.right })
  }

  return (
    <>
      <button
        ref={botao}
        type="button"
        className="botao-icone botao-icone--menu"
        aria-haspopup="true"
        aria-expanded={posicao !== null}
        aria-label={`Mais ações da OP ${numeroOp}`}
        onClick={alternar}
      >
        <IconeReticencias />
      </button>
      {posicao &&
        createPortal(
          <div className="menu-flutuante" style={{ top: posicao.top, right: posicao.right }}>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setPosicao(null)
                onRemover()
              }}
            >
              Remover da fila
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}
