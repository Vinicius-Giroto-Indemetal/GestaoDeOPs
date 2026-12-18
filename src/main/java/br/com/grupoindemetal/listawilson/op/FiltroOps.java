package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Filtros da lista de OPs a custear. Todos opcionais individualmente; a regra de quais combinações
 * são válidas fica em {@link OpService}. {@code situacoes} são códigos de {@code E900COP.SITORP};
 * lista vazia significa todas as situações.
 */
public record FiltroOps(
        LocalDate dataEntregaInicio,
        LocalDate dataEntregaFim,
        Long numeroOp,
        String codigoComponente,
        BigDecimal larguraMaterial,
        Integer codigoFilial,
        List<String> situacoes) {

    public FiltroOps {
        situacoes = situacoes == null ? List.of() : List.copyOf(situacoes);
    }

    public FiltroOps(LocalDate dataEntregaInicio, LocalDate dataEntregaFim, Long numeroOp, String codigoComponente,
            BigDecimal larguraMaterial, Integer codigoFilial) {
        this(dataEntregaInicio, dataEntregaFim, numeroOp, codigoComponente, larguraMaterial, codigoFilial, List.of());
    }
}
