package br.com.grupoindemetal.listawilson.fila;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

public record SelecaoFila(@NotEmpty List<@NotNull @Positive Long> numerosOp) {
}
