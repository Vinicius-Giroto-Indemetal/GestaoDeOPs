package br.com.grupoindemetal.listawilson.fila;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.grupoindemetal.listawilson.op.OpACustear;
import br.com.grupoindemetal.listawilson.op.OpRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class FilaServiceTest {

    private final FilaRepository filaRepository = mock(FilaRepository.class);
    private final OpRepository opRepository = mock(OpRepository.class);
    private final FilaService service = new FilaService(filaRepository, opRepository);

    private static OpACustear op(long numero) {
        return new OpACustear(numero, 100, LocalDate.of(2026, 1, 20), "P1", "Produto 1", 10, "Cliente 10",
                new BigDecimal("330"), new BigDecimal("28.47"), null, null, null);
    }

    @Test
    void listaFilaComDetalhesDoSapiensEmOrdemDeInclusao() {
        var agora = LocalDateTime.of(2026, 1, 5, 8, 30);
        when(filaRepository.listarAtivas()).thenReturn(List.of(
                new RegistroFila(20, true, agora), new RegistroFila(10, false, agora.plusMinutes(1))));
        when(opRepository.buscarPorNumeros(List.of(20L, 10L))).thenReturn(List.of(op(10)));

        var fila = service.listar();

        assertEquals(List.of(20L, 10L), fila.stream().map(ItemFila::numeroOp).toList());
        assertNull(fila.get(0).detalhes());
        assertEquals(op(10), fila.get(1).detalhes());
        assertEquals(true, fila.get(0).liberadaParaProducao());
    }

    @Test
    void incluiSomenteQuandoTodasExistemNoSapiens() {
        when(opRepository.buscarPorNumeros(List.of(1L, 2L))).thenReturn(List.of(op(1), op(2)));
        when(filaRepository.numerosAtivos()).thenReturn(List.of(1L, 2L));

        assertEquals(List.of(1L, 2L), service.incluir(List.of(1L, 2L, 1L)));
        verify(filaRepository).incluir(1);
        verify(filaRepository).incluir(2);
    }

    @Test
    void rejeitaInclusaoDeOpInexistenteSemIncluirNenhuma() {
        when(opRepository.buscarPorNumeros(List.of(1L, 2L))).thenReturn(List.of(op(1)));

        var erro = assertThrows(IllegalArgumentException.class, () -> service.incluir(List.of(1L, 2L)));

        assertEquals("OP(s) não encontrada(s) para custeio: 2.", erro.getMessage());
        verify(filaRepository, never()).incluir(anyLong());
    }

    @Test
    void removerOpForaDaFilaDa404() {
        when(filaRepository.remover(5)).thenReturn(false);

        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class, () -> service.remover(5)).getStatusCode());
    }

    @Test
    void liberaSomenteQuandoTodasEstaoNaFila() {
        when(filaRepository.numerosAtivos()).thenReturn(List.of(1L, 2L));

        service.liberar(List.of(1L, 2L, 1L));
        verify(filaRepository).liberar(List.of(1L, 2L).stream().collect(java.util.stream.Collectors.toCollection(java.util.LinkedHashSet::new)));

        var erro = assertThrows(IllegalArgumentException.class, () -> service.liberar(List.of(1L, 9L)));
        assertEquals("OP(s) fora da fila: 9.", erro.getMessage());
        verify(filaRepository, never()).liberar(java.util.Set.of(1L, 9L));
    }
}
