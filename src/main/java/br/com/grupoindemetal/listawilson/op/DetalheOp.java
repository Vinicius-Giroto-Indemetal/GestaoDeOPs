package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;

/** Dados de produto e quantidade de uma OP (campos do produto no Sapiens, exceto a quantidade prevista). */
public record DetalheOp(
        long numeroOp,
        BigDecimal largura,
        BigDecimal altura,
        BigDecimal numeroCarreiras,
        BigDecimal quantidadeEtiquetas,
        BigDecimal puxada,
        BigDecimal quantidadePrevista,
        BigDecimal larguraMaterial,
        BigDecimal metrosLineares) {
}
