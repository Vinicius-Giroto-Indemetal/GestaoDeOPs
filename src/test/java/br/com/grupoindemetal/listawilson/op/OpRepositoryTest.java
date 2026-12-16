package br.com.grupoindemetal.listawilson.op;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class OpRepositoryTest {

    @Autowired
    private OpRepository repository;

    @Autowired
    private JdbcClient jdbc;

    @BeforeEach
    void limparTabelas() {
        for (String tabela : new String[] {"e900cop", "e900qdo", "e120ipd", "e120ped", "e075pro", "e085cli", "e900cmo"}) {
            jdbc.sql("delete from " + tabela).update();
        }
        jdbc.sql("insert into e075pro values (2, 'P1', 'Produto 1')").update();
        jdbc.sql("insert into e085cli values (10, 'Cliente 10')").update();
        jdbc.sql("insert into e120ped values (2, 1, 100, 10)").update();
    }

    private void inserirOp(long numorp, String situacao, String dataEntrega) {
        jdbc.sql("insert into e900cop values (2, 1, ?, 100, 'P1', ?, '04')").params(numorp, situacao).update();
        jdbc.sql("insert into e900qdo values (2, '04', ?, 'P1', 1)").param(numorp).update();
        jdbc.sql("insert into e120ipd values (2, 1, 100, 'P1', 1, " + "DATE '" + dataEntrega + "')").update();
    }

    @Test
    void retornaOpLiberadaDentroDoPeriodoComDadosDePedidoProdutoECliente() {
        inserirOp(1, "L", "2026-01-20");

        var resultado = repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null);

        assertEquals(1, resultado.size());
        var op = resultado.get(0);
        assertEquals(new OpACustear(1, 100, LocalDate.of(2026, 1, 20), "P1", "Produto 1", 10, "Cliente 10"), op);
    }

    @Test
    void ignoraOpNaoLiberadaEForaDoPeriodo() {
        inserirOp(5, "A", "2026-01-20");

        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null).isEmpty());
        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31), null).isEmpty());
    }

    @Test
    void periodoIncluiAsDatasLimite() {
        inserirOp(7, "L", "2026-01-31");

        assertEquals(1, repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 31), LocalDate.of(2026, 1, 31), null).size());
    }
    @Test
    void filtraPorComponenteSemDuplicarAOp() {
        inserirOp(1, "L", "2026-01-20");
        inserirComponente(1, "04", 1, "C1");
        inserirComponente(1, "04", 2, "C2");
        inserirComponente(1, "ART", 1, "C1"); // outra origem com a mesma numeração: não vale

        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);

        assertEquals(1, repository.buscarPorDataEntrega(inicio, fim, "C1").size());
        assertEquals(1, repository.buscarPorDataEntrega(inicio, fim, "C2").size());
        assertTrue(repository.buscarPorDataEntrega(inicio, fim, "C9").isEmpty());
        assertEquals(1, repository.buscarPorDataEntrega(inicio, fim, null).size());
    }

    @Test
    void ignoraComponenteDeOutraOrigemNoFiltro() {
        inserirOp(1, "L", "2026-01-20");
        inserirComponente(1, "ART", 1, "C1");

        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), "C1").isEmpty());
    }

    @Test
    void listaComponentesDaOpOrdenadosPelaSequencia() {
        inserirComponente(7, "04", 2, "C2");
        inserirComponente(7, "04", 1, "C1");
        inserirComponente(7, "ART", 1, "C9");
        inserirComponente(8, "04", 1, "C1");
        jdbc.sql("insert into e075pro values (2, 'C1', 'Componente 1')").update();
        jdbc.sql("insert into e075pro values (2, 'C2', 'Componente 2')").update();
        jdbc.sql("insert into e075pro values (2, 'C9', 'Componente 9')").update();

        var componentes = repository.buscarComponentes(7);

        assertEquals(List.of(
                new ComponenteOp(1, "C1", "001", "Componente 1"),
                new ComponenteOp(2, "C2", "001", "Componente 2")), componentes);
    }

    private void inserirComponente(long numorp, String origem, int seq, String codigo) {
        jdbc.sql("insert into e900cmo values (2, ?, ?, ?, ?, '001')").params(origem, numorp, seq, codigo).update();
    }

    @Test
    void naoCruzaQuadroDeOutraOrigemComAMesmaNumeracao() {
        jdbc.sql("insert into e900cop values (2, 1, 1, 100, 'P1', 'L', '04')").update();
        jdbc.sql("insert into e900qdo values (2, 'ART', 1, 'P1', 1)").update();
        jdbc.sql("insert into e120ipd values (2, 1, 100, 'P1', 1, DATE '2026-01-20')").update();

        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null).isEmpty());
    }
}
