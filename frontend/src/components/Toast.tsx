import { useEffect } from 'react'
import { IconeCheck, IconeFechar } from './Icones'

const DURACAO_MS = 5000

/** Aviso de sucesso que some sozinho; quem usa limpa a mensagem em `onFechar`. */
export default function Toast({ mensagem, onFechar }: { mensagem: string; onFechar: () => void }) {
  useEffect(() => {
    if (!mensagem) return
    const temporizador = setTimeout(onFechar, DURACAO_MS)
    return () => clearTimeout(temporizador)
  }, [mensagem, onFechar])

  if (!mensagem) return null

  return (
    <div className="toast-aviso" role="status">
      <IconeCheck />
      <span>{mensagem}</span>
      <button type="button" aria-label="Fechar aviso" onClick={onFechar}>
        <IconeFechar tamanho={14} />
      </button>
    </div>
  )
}
