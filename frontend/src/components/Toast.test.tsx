import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Toast from './Toast'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('some sozinho depois de alguns segundos', () => {
  vi.useFakeTimers()
  const aoFechar = vi.fn()
  render(<Toast mensagem="3 OPs liberadas" onFechar={aoFechar} />)

  expect(screen.getByRole('status').textContent).toContain('3 OPs liberadas')
  act(() => {
    vi.advanceTimersByTime(4999)
  })
  expect(aoFechar).not.toHaveBeenCalled()
  act(() => {
    vi.advanceTimersByTime(1)
  })
  expect(aoFechar).toHaveBeenCalledTimes(1)
})

it('fecha no botão e não aparece sem mensagem', () => {
  const aoFechar = vi.fn()
  const { rerender } = render(<Toast mensagem="OP 1 removida da fila." onFechar={aoFechar} />)
  fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }))
  expect(aoFechar).toHaveBeenCalled()

  rerender(<Toast mensagem="" onFechar={aoFechar} />)
  expect(screen.queryByRole('status')).toBeNull()
})
