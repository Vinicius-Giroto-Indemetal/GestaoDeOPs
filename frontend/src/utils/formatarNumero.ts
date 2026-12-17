/** Formata em pt-BR com até 2 casas decimais. */
export const formatarNumero = (valor: number) =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
