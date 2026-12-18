package br.com.grupoindemetal.listawilson.fila;

import java.time.LocalDateTime;

/** Linha da tabela {@code ops} do MariaDB, sem os dados do Sapiens. */
record RegistroFila(long numeroOp, boolean liberadaParaProducao, LocalDateTime incluidaEm) {
}
