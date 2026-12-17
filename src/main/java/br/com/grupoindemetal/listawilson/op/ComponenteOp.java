package br.com.grupoindemetal.listawilson.op;

/** Componente consumido por uma OP. */
public record ComponenteOp(int sequencia, String codigoComponente, String derivacao, String descricao, String familia) {
}
