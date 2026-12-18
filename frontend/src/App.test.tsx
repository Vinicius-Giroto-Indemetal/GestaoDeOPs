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
  quantidadePedido: 1500,
  quantidadeOp: 780,
  valorItem: 1234.5,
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
      .map((linha) => linha.querySelectorAll('td')[1].textContent)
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

  expect(await screen.findByText('1.234,50')).toBeTruthy()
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

  expect(await screen.findByText('3 OPs encontradas')).toBeTruthy()
  expect(screen.getByText('1.234,75 m lineares')).toBeTruthy()
})

it('exibe os componentes da OP ao expandir a linha', async () => {
  simularApi({
    '/api/ops/a-custear': [OP],
    '/api/ops/1/componentes': [
      { sequencia: 1, codigoComponente: '01.010.00037', derivacao: '330', descricao: 'FASSON PP', familia: 'BOPP METALIZADO', quantidadePrevista: 0.02495 },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  fireEvent.click(await screen.findByRole('button', { name: 'Mostrar componentes da OP 1' }))
  expect(await screen.findByText('FASSON PP')).toBeTruthy()
  expect(screen.getByText('BOPP METALIZADO')).toBeTruthy()
  expect(screen.getByText('0,02495')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Ocultar componentes da OP 1' }))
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

it('envia as situações marcadas e, sem marcar nenhuma, não filtra por situação', async () => {
  const fetchMock = simularApi({ '/api/ops/a-custear': [OP] })
  renderizar()
  fireEvent.change(screen.getByLabelText('Nº da OP'), { target: { value: '2902' } })
  buscar()
  expect(await screen.findByText('20/01/2026')).toBeTruthy()
  expect(String(fetchMock.mock.calls[0][0])).toBe('/api/ops/a-custear?numeroOp=2902')

  fireEvent.click(screen.getByLabelText('Situação da OP'))
  fireEvent.click(screen.getByLabelText('A · Andamento'))
  fireEvent.click(screen.getByLabelText('L · Liberada'))
  buscar()

  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3)) // busca + fila + nova busca
  const buscas = fetchMock.mock.calls.map((c) => String(c[0])).filter((u) => u.startsWith('/api/ops/a-custear'))
  expect(buscas[1]).toBe('/api/ops/a-custear?numeroOp=2902&situacoes=A&situacoes=L')
})

it('oculta OPs já na fila, inclui as selecionadas e as tira da lista', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    const caminho = String(url).split('?')[0]
    let data: unknown = []
    if (caminho === '/api/ops/a-custear') data = [OP, { ...OP, numeroOp: 2 }, { ...OP, numeroOp: 3 }]
    if (caminho === '/api/fila/numeros') data = [3]
    if (caminho === '/api/fila' && init?.method === 'POST') data = [3, 1, 2]
    return new Response(JSON.stringify({ status: 'success', message: null, data }), { status: 200 })
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()
  await screen.findAllByText('20/01/2026')

  expect(screen.queryByLabelText('Selecionar OP 3')).toBeNull()
  expect(screen.getByText('2 OPs encontradas')).toBeTruthy()
  expect(screen.getByText('1 já está na fila e não é exibida')).toBeTruthy()

  fireEvent.click(screen.getByLabelText('Selecionar todas as OPs'))
  fireEvent.click(screen.getByRole('button', { name: 'Incluir selecionadas (2)' }))

  expect(await screen.findByText('2 OPs incluídas na fila')).toBeTruthy()
  await waitFor(() => expect(screen.queryByText('Processando...')).toBeNull())
  const chamadaPost = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!
  expect(String(chamadaPost[0])).toBe('/api/fila')
  expect(JSON.parse(String(chamadaPost[1]!.body))).toEqual({ numerosOp: [1, 2] })
  expect(screen.getByText('Todas as OPs encontradas já estão na fila.')).toBeTruthy()
  expect(screen.queryByLabelText('Selecionar OP 1')).toBeNull()
})

it('diferencia busca sem resultado de busca cujas OPs já estão na fila', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const caminho = String(url).split('?')[0]
    const data = caminho === '/api/ops/a-custear' ? [OP] : caminho === '/api/fila/numeros' ? [1] : []
    return new Response(JSON.stringify({ status: 'success', message: null, data }), { status: 200 })
  })
  renderizar()
  fireEvent.change(screen.getByLabelText('Nº da OP'), { target: { value: '1' } })
  buscar()

  expect(await screen.findByText('Todas as OPs encontradas já estão na fila.')).toBeTruthy()
  expect(screen.queryByText('Nenhuma OP encontrada.')).toBeNull()
})

it('mostra a fila, libera em lote com pop-up bloqueante, remove e sinaliza OP que saiu do Sapiens', async () => {
  let itens = [
    { numeroOp: 1, liberadaParaProducao: false, incluidaEm: '2026-01-05T08:30:00', detalhes: OP },
    { numeroOp: 2, liberadaParaProducao: true, incluidaEm: '2026-01-05T08:40:00', detalhes: { ...OP, numeroOp: 2 } },
    { numeroOp: 9, liberadaParaProducao: false, incluidaEm: '2026-01-05T09:00:00', detalhes: null },
  ]
  let concluirLiberacao: () => void = () => {}
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    const resposta = (data: unknown) => new Response(JSON.stringify({ status: 'success', message: null, data }), { status: 200 })
    if (String(url) === '/api/fila/liberacao') {
      await new Promise<void>((resolve) => (concluirLiberacao = resolve))
      itens = itens.map((i) => ({ ...i, liberadaParaProducao: true }))
      return resposta(null)
    }
    if (init?.method === 'DELETE') {
      itens = itens.filter((i) => i.numeroOp !== 1)
      return resposta(null)
    }
    return resposta(String(url) === '/api/fila' ? itens : [])
  })
  render(
    <MemoryRouter initialEntries={['/fila']}>
      <App />
    </MemoryRouter>,
  )

  expect(await screen.findByText('3 OPs na fila')).toBeTruthy()
  expect(screen.getByText(/OP não encontrada no Sapiens/)).toBeTruthy()
  expect(screen.getByText('Liberada', { selector: '.status-badge' })).toBeTruthy()
  expect((screen.getByLabelText('Selecionar OP 2') as HTMLInputElement).disabled).toBe(true)
  expect(screen.queryByText('Processando...')).toBeNull()

  fireEvent.click(screen.getByLabelText('Selecionar todas as OPs'))
  fireEvent.click(screen.getByRole('button', { name: 'Liberar selecionadas (2)' }))

  expect(await screen.findByText('Processando...')).toBeTruthy()
  expect(screen.getByText('Liberando 2 OPs para produção')).toBeTruthy()
  concluirLiberacao()
  expect(await screen.findByText('2 OPs liberadas')).toBeTruthy()
  await waitFor(() => expect(screen.queryByText('Processando...')).toBeNull())
  const liberacao = fetchMock.mock.calls.find(([url]) => String(url) === '/api/fila/liberacao')!
  expect(JSON.parse(String(liberacao[1]!.body))).toEqual({ numerosOp: [1, 9] })

  fireEvent.click(screen.getByRole('button', { name: 'Mais ações da OP 1' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Remover da fila' }))
  expect(await screen.findByText('Remover a OP 1 da fila?')).toBeTruthy()
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
  fireEvent.click(screen.getByRole('button', { name: 'Remover OP' }))
  expect(await screen.findByText('OP 1 removida da fila.')).toBeTruthy()
  const remocao = fetchMock.mock.calls.find(([, init]) => init?.method === 'DELETE')!
  expect(String(remocao[0])).toBe('/api/fila/1')
})

it('fecha o pop-up e mostra o erro quando a liberação falha', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    if (String(url) === '/api/fila/liberacao') {
      return new Response(JSON.stringify({ status: 'error', message: 'OP(s) fora da fila: 1.', data: null }), { status: 400 })
    }
    const itens = [{ numeroOp: 1, liberadaParaProducao: false, incluidaEm: '2026-01-05T08:30:00', detalhes: OP }]
    return new Response(JSON.stringify({ status: 'success', message: null, data: itens }), { status: 200 })
  })
  render(
    <MemoryRouter initialEntries={['/fila']}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByText('1 OP na fila')

  fireEvent.click(screen.getByLabelText('Selecionar OP 1'))
  fireEvent.click(screen.getByRole('button', { name: 'Liberar selecionadas (1)' }))

  expect(await screen.findByText('OP(s) fora da fila: 1.')).toBeTruthy()
  await waitFor(() => expect(screen.queryByText('Processando...')).toBeNull())
})

it('navega entre a busca e a fila pelo menu', async () => {
  simularApi({ '/api/fila': [] })
  renderizar()
  fireEvent.click(screen.getByRole('link', { name: 'Fila' }))

  expect(await screen.findByText('A fila está vazia.')).toBeTruthy()
})

function renderizarFila(itens: unknown[]) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(JSON.stringify({ status: 'success', message: null, data: itens }), { status: 200 }),
  )
  render(
    <MemoryRouter initialEntries={['/fila']}>
      <App />
    </MemoryRouter>,
  )
}

const ITENS_FILA = [
  { numeroOp: 1, liberadaParaProducao: true, incluidaEm: '2026-01-05T08:30:00', detalhes: { ...OP, numeroOp: 1 } },
  { numeroOp: 2, liberadaParaProducao: false, incluidaEm: '2026-01-10T09:00:00', detalhes: { ...OP, numeroOp: 2 } },
  { numeroOp: 3, liberadaParaProducao: false, incluidaEm: '2026-01-15T10:00:00', detalhes: { ...OP, numeroOp: 3 } },
]

it('filtra a fila por liberada e limpa o filtro', async () => {
  renderizarFila(ITENS_FILA)
  await screen.findByText(/OPs? na fila/)

  fireEvent.change(screen.getByLabelText('Liberada'), { target: { value: 'sim' } })
  expect(screen.getByText(/1 de 3 OPs na fila/)).toBeTruthy()
  expect(screen.getByText('28,47 m lineares')).toBeTruthy()
  expect(screen.queryByLabelText('Selecionar OP 2')).toBeNull()

  fireEvent.change(screen.getByLabelText('Liberada'), { target: { value: 'nao' } })
  expect(screen.getByLabelText('Selecionar OP 3')).toBeTruthy()
  expect(screen.queryByLabelText('Selecionar OP 1')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Limpar filtro' }))
  expect(screen.getByText('3 OPs na fila')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Limpar filtro' })).toBeNull()
})

it('abre os detalhes da OP na fila com dimensões, puxada e quantidades', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const caminho = String(url)
    let data: unknown = []
    if (caminho === '/api/fila') data = [ITENS_FILA[0]]
    if (caminho === '/api/ops/1/detalhes') {
      data = {
        numeroOp: 1,
        largura: 70,
        altura: 180,
        numeroCarreiras: 4,
        quantidadeEtiquetas: 1000,
        puxada: 183,
        quantidadePrevista: 1980,
        larguraMaterial: 330,
        metrosLineares: 90.585,
      }
    }
    return new Response(JSON.stringify({ status: 'success', message: null, data }), { status: 200 })
  })
  render(
    <MemoryRouter initialEntries={['/fila']}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByText(/OPs? na fila/)

  fireEvent.click(screen.getByRole('button', { name: 'Mostrar detalhes da OP 1' }))

  expect(await screen.findByText('70 x 180')).toBeTruthy()
  expect(screen.getByText('1.000')).toBeTruthy()
  expect(screen.getByText('183')).toBeTruthy()
  expect(screen.getByText('1.980')).toBeTruthy()
  expect(screen.getByText('Largura do material (mm)')).toBeTruthy()
  expect(screen.getAllByText('330').length).toBe(2) // coluna da tabela + painel
  expect(screen.getByText('90,59')).toBeTruthy()
  expect(fetchMock.mock.calls.some(([url]) => String(url) === '/api/ops/1/detalhes')).toBe(true)
})

it('mostra os dias de atraso em entregas vencidas e some nas que estão no prazo', async () => {
  const amanha = new Date(Date.now() + 86_400_000)
  const noPrazo = `${amanha.getFullYear()}-${String(amanha.getMonth() + 1).padStart(2, '0')}-${String(amanha.getDate()).padStart(2, '0')}`
  simularApi({ '/api/ops/a-custear': [{ ...OP, dataEntrega: '2000-01-01' }, { ...OP, numeroOp: 2, dataEntrega: noPrazo }] })
  renderizar()
  preencherPeriodo('2000-01-01', '2100-01-01')
  buscar()

  expect(await screen.findAllByText(/dias de atraso/)).toHaveLength(1)
  expect(screen.getByText('1 atrasada')).toBeTruthy()
})

it('mantém a ação em lote desabilitada sem seleção e cancelar a remoção não grava', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const data = String(url) === '/api/fila' ? [ITENS_FILA[0]] : []
    return new Response(JSON.stringify({ status: 'success', message: null, data }), { status: 200 })
  })
  render(
    <MemoryRouter initialEntries={['/fila']}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByText(/OPs? na fila/)
  expect((screen.getByRole('button', { name: 'Liberar selecionadas (0)' }) as HTMLButtonElement).disabled).toBe(true)

  fireEvent.click(screen.getByRole('button', { name: 'Mais ações da OP 1' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Remover da fila' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Cancelar' }))
  await waitFor(() => expect(screen.queryByText('Remover a OP 1 da fila?')).toBeNull())
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
})

it('exibe quantidade do pedido, quantidade da OP e valor do item, com traço quando ausentes', async () => {
  simularApi({
    '/api/ops/a-custear': [
      { ...OP, numeroOp: 1, quantidadePedido: 1500, quantidadeOp: 780, valorItem: 1234.5 },
      { ...OP, numeroOp: 2, quantidadePedido: null, quantidadeOp: null, valorItem: null },
    ],
  })
  renderizar()
  preencherPeriodo('2026-01-01', '2026-01-31')
  buscar()

  expect(await screen.findByText('1.500')).toBeTruthy()
  expect(screen.getByText('780')).toBeTruthy()
  expect(screen.getByText(/R\$\s1\.234,50/)).toBeTruthy()
  expect(screen.getAllByText('-')).toHaveLength(3)
  expect(screen.getByRole('button', { name: /Qtd\. pedido/ })).toBeTruthy()
})
