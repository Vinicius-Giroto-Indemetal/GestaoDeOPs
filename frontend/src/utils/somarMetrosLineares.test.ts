import { expect, it } from 'vitest'
import type { OpACustear } from '../api/ops'
import { somarMetrosLineares } from './somarMetrosLineares'

const op = (metrosLineares: number | null) => ({ metrosLineares }) as OpACustear

it('soma os metros lineares ignorando as OPs sem cálculo', () => {
  expect(somarMetrosLineares([op(28.47), op(null), op(1.5)])).toBeCloseTo(29.97)
})

it('retorna zero para lista vazia', () => {
  expect(somarMetrosLineares([])).toBe(0)
})
