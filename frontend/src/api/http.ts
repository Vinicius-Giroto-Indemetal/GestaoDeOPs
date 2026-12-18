const REQUEST_TIMEOUT_MS = 30_000

export class HttpRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'HttpRequestError'
  }
}

interface ApiEnvelope<T> {
  status: string
  message: string | null
  data: T
}

async function requisicao<T>(url: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const res = await fetch(url, { ...init, signal: controller.signal })
    const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null
    if (!res.ok) {
      throw new HttpRequestError(body?.message || `Erro ${res.status} ${res.statusText}`, res.status)
    }
    if (body?.data === undefined) throw new Error('Resposta da API sem campo "data".')
    return body.data
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Tempo da requisição excedido.')
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

export const get = <T>(url: string) => requisicao<T>(url)

export const post = <T>(url: string, body: unknown) =>
  requisicao<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const patch = <T>(url: string, body: unknown) =>
  requisicao<T>(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const del = <T>(url: string) => requisicao<T>(url, { method: 'DELETE' })
