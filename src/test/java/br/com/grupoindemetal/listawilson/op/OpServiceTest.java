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
        var op = new OpACustear(1, 2, inicio, "P1", "Produto", 3, "Cliente", new BigDecimal("330"), new BigDecimal("28.47"), null, null, null);
        when(repository.buscar(new FiltroOps(inicio, fim, null, null, null, null))).thenReturn(List.of(op));

        assertEquals(List.of(op), buscar(inicio, fim, null, null));
        verify(repository).buscar(new FiltroOps(inicio, fim, null, null, null, null));
    }

    @Test
    void aceitaPeriodoDeUmUnicoDia() {
        var dia = LocalDate.of(2026, 1, 10);
        buscar(dia, dia, null, null);
        verify(repository).buscar(new FiltroOps(dia, dia, null, null, null, null));
    }

    @Test
    void rejeitaDataInicialMaiorQueFinal() {
        assertThrows(IllegalArgumentException.class,
                () -> buscar(LocalDate.of(2026, 2, 1), LocalDate.of(2026, 1, 1), null, null));
        verifyNoInteractions(repository);
    }

    @Test
    void normalizaCodigoDoComponente() {
        var dia = LocalDate.of(2026, 1, 10);
        buscar(dia, dia, "  C1 ", null);
        buscar(dia, dia, "   ", null);
        verify(repository).buscar(new FiltroOps(dia, dia, null, "C1", null, null));
        verify(repository).buscar(new FiltroOps(dia, dia, null, null, null, null));
    }

    @Test
    void rejeitaNumeroDeOpInvalidoAoBuscarComponentes() {
        assertThrows(IllegalArgumentException.class, () -> service.buscarComponentes(0));
        verifyNoInteractions(repository);
    }

    @Test
    void rejeitaPeriodoIncompleto() {
        assertThrows(IllegalArgumentException.class, () -> buscar(null, LocalDate.now(), null, null));
        assertThrows(IllegalArgumentException.class, () -> buscar(LocalDate.now(), null, null, null));
    }

    @Test
    void repassaLarguraDoMaterialAoRepository() {
        var dia = LocalDate.of(2026, 1, 10);
        buscar(dia, dia, null, new BigDecimal("330"));
        verify(repository).buscar(new FiltroOps(dia, dia, null, null, new BigDecimal("330"), null));
    }

    @Test
    void rejeitaLarguraDoMaterialNaoPositiva() {
        var dia = LocalDate.of(2026, 1, 10);
        assertThrows(IllegalArgumentException.class, () -> buscar(dia, dia, null, BigDecimal.ZERO));
        assertThrows(IllegalArgumentException.class, () -> buscar(dia, dia, null, new BigDecimal("-1")));
        verifyNoInteractions(repository);
    }

    private List<OpACustear> buscar(LocalDate inicio, LocalDate fim, String componente, BigDecimal largura) {
        return service.buscarACustear(new FiltroOps(inicio, fim, null, componente, largura, null));
    }

    @Test
    void numeroDaOpDispensaOPeriodo() {
        var filtro = new FiltroOps(null, null, 290249L, null, null, null);
        service.buscarACustear(filtro);
        verify(repository).buscar(filtro);
    }

    @Test
    void comNumeroDaOpOPeriodoInformadoPrecisaEstarCompletoEValido() {
        var dia = LocalDate.of(2026, 1, 10);
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(dia, null, 1L, null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(dia, dia.minusDays(1), 1L, null, null, null)));
        verifyNoInteractions(repository);
    }

    @Test
    void rejeitaNumeroDaOpNaoPositivo() {
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(null, null, 0L, null, null, null)));
        verifyNoInteractions(repository);
    }

    @Test
    void semNumeroDaOpSemPeriodoEhRejeitado() {
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(null, null, null, "C1", null, null)));
        verifyNoInteractions(repository);
    }

    @Test
    void aceitaApenasFiliais1e3() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(new FiltroOps(dia, dia, null, null, null, 3));
        verify(repository).buscar(new FiltroOps(dia, dia, null, null, null, 3));
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(dia, dia, null, null, null, 2)));
    }

    @Test
    void normalizaSituacoesEIgnoraVaziasERepetidas() {
        var dia = LocalDate.of(2026, 1, 10);
        service.buscarACustear(new FiltroOps(dia, dia, null, null, null, null, List.of("l", " A ", "L", "")));
        verify(repository).buscar(new FiltroOps(dia, dia, null, null, null, null, List.of("L", "A")));
    }

    @Test
    void rejeitaSituacaoDesconhecida() {
        var dia = LocalDate.of(2026, 1, 10);
        assertThrows(IllegalArgumentException.class,
                () -> service.buscarACustear(new FiltroOps(dia, dia, null, null, null, null, List.of("L", "X"))));
        verifyNoInteractions(repository);
    }

    @Test
    void detalheDeOpInexistenteDa404EOpInvalidaDa400() {
        when(repository.buscarDetalhe(7)).thenReturn(java.util.Optional.empty());

        assertEquals(org.springframework.http.HttpStatus.NOT_FOUND,
                assertThrows(org.springframework.web.server.ResponseStatusException.class, () -> service.buscarDetalhe(7))
                        .getStatusCode());
        assertThrows(IllegalArgumentException.class, () -> service.buscarDetalhe(0));
    }
}
