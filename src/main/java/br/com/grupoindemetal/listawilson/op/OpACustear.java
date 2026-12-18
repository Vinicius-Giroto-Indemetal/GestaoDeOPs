package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;
import java.time.LocalDate;

/** OP liberada que aparece na lista de custeio, com dados do pedido, produto e cliente. */
public record OpACustear(
        long numeroOp,
        long numeroPedido,
        LocalDate dataEntrega,
        String codigoProduto,
        String descricaoProduto,
        long codigoCliente,
        String nomeCliente,
        BigDecimal larguraMaterial,
        BigDecimal metrosLineares,
        BigDecimal quantidadePedido,
        BigDecimal quantidadeOp,
        BigDecimal valorItem) {
}
