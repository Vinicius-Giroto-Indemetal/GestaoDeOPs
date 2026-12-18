import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const OP = {
  numeroOp: 1,
  numeroPedido: 100,
  dataEntrega: '2026-01-20',
  codigoProduto: 'P1',
  descricaoProduto: 'Produto 1',
  codigoCliente: 10,
  nomeCliente: 'Cliente 10',
  larguraMaterial: 330,
  metrosLineares: 28.47,
}

function simularApi(respostas: Record<string, unknown>, status = 200) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const data = respostas[String(url).split('?')[0]] ?? []
    const body = status === 200 ? { status: 'success', message: null, data } : data
    return new Response(JSON.stringify(body), { status })
  })
}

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

function buscar() {
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
}

it('busca OPs pelo período de entrega e exibe o resultado', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [OP] })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  expect(await screen.findByText('20/01/2026')).toBeTruthy()
  expect(screen.getByText('10 - Cliente 10')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    '/api/ops/a-custear?dataEntregaInicio=2026-01-01&dataEntregaFim=2026-01-31',
  )
})

it('envia o filtro de componente quando preenchido', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [OP] })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  fireEvent.change(screen.getByLabelText('Componente (opcional)'), { target: { value: '0101000037' } })
  buscar()

  await screen.findByText('20/01/2026')
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    '/api/ops/a-custear?dataEntregaInicio=2026-01-01&dataEntregaFim=2026-01-31&codigoComponente=01.010.00037',
  )
})

it('envia a largura do material e exibe a coluna de largura', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [{ ...OP, larguraMaterial: 330.5 }] })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  fireEvent.change(screen.getByLabelText('Largura do material (mm)'), { target: { value: '330.5' } })
  buscar()

  expect(await screen.findByText('330,5')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    '/api/ops/a-custear?dataEntregaInicio=2026-01-01&dataEntregaFim=2026-01-31&larguraMaterial=330.5',
  )
})

it('ordena pela tabela: entrega por padrão e ciclo crescente, decrescente, padrão ao clicar na coluna', async () => {
  simularApi({
    '/api/ops/a-custear': [
      { ...OP, numeroOp: 1, dataEntrega: '2026-01-20', larguraMaterial: 300 },
      { ...OP, numeroOp: 2, dataEntrega: '2026-01-05', larguraMaterial: 500 },
      { ...OP, numeroOp: 3, dataEntrega: '2026-01-10', larguraMaterial: 100 },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()
  await screen.findByText('20/01/2026')

  const ordemDasOps = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((linha) => linha.querySelector('td')!.textContent)
  const cabecalho = () => screen.getByRole('button', { name: /Largura \(mm\)/ })

  expect(ordemDasOps()).toEqual(['2', '3', '1']) // padrão: entrega crescente
  fireEvent.click(cabecalho())
  expect(ordemDasOps()).toEqual(['3', '1', '2']) // largura crescente
  fireEvent.click(cabecalho())
  expect(ordemDasOps()).toEqual(['2', '1', '3']) // largura decrescente
  fireEvent.click(cabecalho())
  expect(ordemDasOps()).toEqual(['2', '3', '1']) // volta ao padrão
})

it('busca por número da OP sem exigir o período de entrega', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [OP] })
  renderizar()
  fireEvent.change(screen.getByLabelText('Nº da OP'), { target: { value: '29a02' } })
  buscar()

  expect(await screen.findByText('20/01/2026')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe('/api/ops/a-custear?numeroOp=2902')
})

it('sem número da OP o período continua obrigatório', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  renderizar()
  buscar()

  expect((screen.getByLabelText('Entrega de') as HTMLInputElement).required).toBe(true)
  await waitFor(() => expect(fetchMock).not.toHaveBeenCalled())
})

it('com número da OP e uma data preenchida, exige a outra data', () => {
  renderizar()
  fireEvent.change(screen.getByLabelText('Nº da OP'), { target: { value: '1' } })
  expect((screen.getByLabelText('Entrega de') as HTMLInputElement).required).toBe(false)

  fireEvent.change(screen.getByLabelText('Entrega de'), { target: { value: '2026-01-01' } })
  expect((screen.getByLabelText('Entrega até') as HTMLInputElement).required).toBe(true)
})

it('exibe os metros lineares formatados e traço quando não há cálculo', async () => {
  simularApi({
    '/api/ops/a-custear': [
      { ...OP, numeroOp: 1, metrosLineares: 1234.5 },
      { ...OP, numeroOp: 2, metrosLineares: null },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  expect(await screen.findByText('1.234,5')).toBeTruthy()
  expect(screen.getByText('-')).toBeTruthy()
})

it('exibe o total de metros lineares das OPs listadas', async () => {
  simularApi({
    '/api/ops/a-custear': [
      { ...OP, numeroOp: 1, metrosLineares: 1000.5 },
      { ...OP, numeroOp: 2, metrosLineares: 234.25 },
      { ...OP, numeroOp: 3, metrosLineares: null },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  expect(await screen.findByText(/3 OP\(s\) encontrada\(s\) · Total: 1\.234,75 m lineares/)).toBeTruthy()
})

it('exibe os componentes da OP ao expandir a linha', async () => {
  simularApi({
    '/api/ops/a-custear': [OP],
    '/api/ops/1/componentes': [
      { sequencia: 1, codigoComponente: '01.010.00037', derivacao: '330', descricao: 'FASSON PP', familia: 'BOPP METALIZADO' },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  fireEvent.click(await screen.findByRole('button', { name: 'Componentes' }))
  expect(await screen.findByText('FASSON PP')).toBeTruthy()
  expect(screen.getByText('BOPP METALIZADO')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Ocultar' }))
  expect(screen.queryByText('FASSON PP')).toBeNull()
})

it('exibe mensagem quando não há OPs', async () => {
  simularApi({ '/api/ops/a-custear': [] })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  expect(await screen.findByText('Nenhuma OP encontrada.')).toBeTruthy()
})

it('exibe a mensagem de erro da API', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    async () =>
      new Response(JSON.stringify({ status: 'error', message: 'Erro interno do servidor', data: null }), {
        status: 500,
      }),
  )
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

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

it('envia a filial escolhida na busca', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [OP] })
  renderizar()
  fireEvent.change(screen.getByLabelText('Nº da OP'), { target: { value: '2902' } })
  fireEvent.change(screen.getByLabelText('Filial'), { target: { value: '3' } })
  buscar()

  expect(await screen.findByText('20/01/2026')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe('/api/ops/a-custear?numeroOp=2902&codigoFilial=3')
})
