package br.com.grupoindemetal.listawilson.fila;

import br.com.grupoindemetal.listawilson.op.OpACustear;
import java.time.LocalDateTime;

/** OP na fila. {@code detalhes} vem do Sapiens e é nulo se a OP não está mais liberada lá. */
public record ItemFila(long numeroOp, boolean liberadaParaProducao, LocalDateTime incluidaEm, OpACustear detalhes) {
}
