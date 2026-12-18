package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;

/** Componente consumido por uma OP. */
public record ComponenteOp(int sequencia, String codigoComponente, String derivacao, String descricao, String familia,
        BigDecimal quantidadePrevista) {
}
