/** Formata em pt-BR com até `casas` casas decimais (padrão 2). */
export const formatarNumero = (valor: number, casas = 2) =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: casas })

/** Metros lineares: sempre 2 casas decimais, pt-BR (ex.: 1.449,90). */
export const formatarMetros = (valor: number) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** "1 OP" / "3 OPs". */
export const contarOps = (quantidade: number) => `${quantidade} ${quantidade === 1 ? 'OP' : 'OPs'}`

/** "1 liberada" / "3 liberadas" (concorda com o feminino de OP). */
export const contarOpsComAdjetivo = (quantidade: number, singular: string, plural: string) =>
  `${contarOps(quantidade)} ${quantidade === 1 ? singular : plural}`

/** Valor monetário em reais, pt-BR (ex.: R$ 1.234,50). */
export const formatarMoeda = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
