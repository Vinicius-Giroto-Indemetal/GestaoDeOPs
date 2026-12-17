import type { OpACustear } from '../api/ops'

/** Soma os metros lineares das OPs; OPs sem cálculo (nulo) não entram na soma. */
export const somarMetrosLineares = (ops: OpACustear[]) =>
  ops.reduce((total, op) => total + (op.metrosLineares ?? 0), 0)
