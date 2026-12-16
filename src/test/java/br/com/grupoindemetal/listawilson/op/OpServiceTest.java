package br.com.grupoindemetal.listawilson.op;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class OpServiceTest {

    private final OpRepository repository = mock(OpRepository.class);
    private final OpService service = new OpService(repository);

    @Test
    void delegaAoRepositoryComPeriodoValido() {
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);
        var op = new OpACustear(1, 2, inicio, "P1", "Produto", 3, "Cliente", new BigDecimal("330"));
        when(repository.buscarPorDataEntrega(inicio, fim, null, null)).thenReturn(List.of(op));

        assertEquals(List.of(op), service.buscarACustear(inicio, fim, null, null));
        verify(repository).buscarPorDataEntrega(inicio, fim, null, null);
    }

    @Test
    void aceitaPeriodoDeUmUnicoDia() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(dia, dia, null, null);
        verify(repository).buscarPorDataEntrega(dia, dia, null, null);
    }

    @Test
    void rejeitaDataInicialMaiorQueFinal() {
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(LocalDate.of(2026, 2, 1), LocalDate.of(2026, 1, 1), null, null));
        verifyNoInteractions(repository);
    }

    @Test
    void normalizaCodigoDoComponente() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(dia, dia, "  C1 ", null);
        service.buscarACustear(dia, dia, "   ", null);
        verify(repository).buscarPorDataEntrega(dia, dia, "C1", null);
        verify(repository).buscarPorDataEntrega(dia, dia, null, null);
    }

    @Test
    void rejeitaNumeroDeOpInvalidoAoBuscarComponentes() {
        assertThrows(IllegalArgumentException.class, () -> service.buscarComponentes(0));
        verifyNoInteractions(repository);
    }

    @Test
    void rejeitaPeriodoIncompleto() {
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(null, LocalDate.now(), null, null));
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(LocalDate.now(), null, null, null));
    }

    @Test
    void repassaLarguraDoMaterialAoRepository() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(dia, dia, null, new BigDecimal("330"));
        verify(repository).buscarPorDataEntrega(dia, dia, null, new BigDecimal("330"));
    }

    @Test
    void rejeitaLarguraDoMaterialNaoPositiva() {
        var dia = LocalDate.of(2026, 1, 10);
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(dia, dia, null, BigDecimal.ZERO));
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(dia, dia, null, new BigDecimal("-1")));
        verifyNoInteractions(repository);
    }
}
