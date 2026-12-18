package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Filtros da lista de OPs a custear. Todos opcionais individualmente; a regra de quais combinações
 * são válidas fica em {@link OpService}.
 */
public record FiltroOps(
        LocalDate dataEntregaInicio,
        LocalDate dataEntregaFim,
        Long numeroOp,
        String codigoComponente,
        BigDecimal larguraMaterial,
        Integer codigoFilial) {
}
