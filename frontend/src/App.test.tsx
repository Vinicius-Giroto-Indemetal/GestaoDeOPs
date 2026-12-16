import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderizar() {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
}

function preencherPeriodo(inicio: string, fim: string) {
  fireEvent.change(screen.getByLabelText('Entrega de'), { target: { value: inicio } })
  fireEvent.change(screen.getByLabelText('Entrega até'), { target: { value: fim } })
}

it('busca OPs pelo período de entrega e exibe o resultado', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        status: 'success',
        message: null,
        data: [
          {
            numeroOp: 1,
            numeroPedido: 100,
            dataEntrega: '2026-01-20',
            codigoProduto: 'P1',
            descricaoProduto: 'Produto 1',
            codigoCliente: 10,
            nomeCliente: 'Cliente 10',
          },
        ],
      }),
    ),
  )
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect(await screen.findByText('20/01/2026')).toBeTruthy()
  expect(screen.getByText('10 - Cliente 10')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    '/api/ops/a-custear?dataEntregaInicio=2026-01-01&dataEntregaFim=2026-01-31',
  )
})

it('exibe mensagem quando não há OPs', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: 'success', message: null, data: [] })),
  )
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect(await screen.findByText('Nenhuma OP encontrada no período.')).toBeTruthy()
})

it('exibe a mensagem de erro da API', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: 'error', message: 'Erro interno do servidor', data: null }), {
      status: 500,
    }),
  )
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect(await screen.findByText('Erro interno do servidor')).toBeTruthy()
})

it('não busca quando a data inicial é maior que a final', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  renderizar()
  preencherPeriodo('2026-02-01', '2026-01-01')

  expect(screen.getByText('A data final deve ser maior ou igual à inicial.')).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Buscar' }) as HTMLButtonElement).disabled).toBe(true)
  await waitFor(() => expect(fetchMock).not.toHaveBeenCalled())
})
