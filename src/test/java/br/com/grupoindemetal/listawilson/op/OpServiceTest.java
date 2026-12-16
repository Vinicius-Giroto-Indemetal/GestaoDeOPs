package br.com.grupoindemetal.listawilson.op;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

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
        var op = new OpACustear(1, 2, inicio, "P1", "Produto", 3, "Cliente");
        when(repository.buscarPorDataEntrega(inicio, fim)).thenReturn(List.of(op));

        assertEquals(List.of(op), service.buscarACustear(inicio, fim));
        verify(repository).buscarPorDataEntrega(inicio, fim);
    }

    @Test
    void aceitaPeriodoDeUmUnicoDia() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(dia, dia);
        verify(repository).buscarPorDataEntrega(dia, dia);
    }

    @Test
    void rejeitaDataInicialMaiorQueFinal() {
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(LocalDate.of(2026, 2, 1), LocalDate.of(2026, 1, 1)));
        verifyNoInteractions(repository);
    }

    @Test
    void rejeitaPeriodoIncompleto() {
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(null, LocalDate.now()));
        assertThrows(IllegalArgumentException.class, () -> service.buscarACustear(LocalDate.now(), null));
    }
}
