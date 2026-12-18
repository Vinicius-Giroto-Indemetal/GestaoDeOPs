import { expect, it } from 'vitest'
import { resumirSituacoes } from './situacoesOp'

it('resume a escolha de situações', () => {
  expect(resumirSituacoes([])).toBe('Todas')
  expect(resumirSituacoes(['A', 'L'])).toBe('L, A') // na ordem da lista, não da escolha
  expect(resumirSituacoes(['E', 'L', 'A', 'F'])).toBe('4 situações')
})
