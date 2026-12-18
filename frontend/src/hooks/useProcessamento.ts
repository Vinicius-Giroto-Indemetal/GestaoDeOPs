import { useRef, useState } from 'react'

/**
 * Controla o pop-up de processamento: `processando` guarda o texto da ação em andamento (ou null).
 * O estado é sempre limpo no fim; erros seguem para quem chamou. Ignora novas ações enquanto uma está rodando.
 */
export function useProcessamento() {
  const [processando, setProcessando] = useState<string | null>(null)
  const emAndamento = useRef(false)

  async function processar(textoAcao: string, acao: () => Promise<void>) {
    if (emAndamento.current) return
    emAndamento.current = true
    setProcessando(textoAcao)
    try {
      await acao()
    } finally {
      emAndamento.current = false
      setProcessando(null)
    }
  }

  return { processando, processar }
}
