/** Formata em pt-BR com até `casas` casas decimais (padrão 2). */
export const formatarNumero = (valor: number, casas = 2) =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: casas })
