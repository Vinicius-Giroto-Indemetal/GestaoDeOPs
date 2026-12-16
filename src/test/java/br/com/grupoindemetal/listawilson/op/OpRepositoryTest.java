package br.com.grupoindemetal.listawilson.op;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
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
        for (String tabela : new String[] {"e900cop", "e900qdo", "e120ipd", "e120ped", "e075pro", "e085cli"}) {
            jdbc.sql("delete from " + tabela).update();
        }
        jdbc.sql("insert into e075pro values (2, 'P1', 'Produto 1')").update();
        jdbc.sql("insert into e085cli values (10, 'Cliente 10')").update();
        jdbc.sql("insert into e120ped values (2, 1, 100, 10)").update();
    }

    private void inserirOp(long numorp, String situacao, String dataEntrega) {
        jdbc.sql("insert into e900cop values (2, 1, ?, 100, 'P1', ?)").params(numorp, situacao).update();
        jdbc.sql("insert into e900qdo values (2, ?, 1)").param(numorp).update();
        jdbc.sql("insert into e120ipd values (2, 1, 100, 'P1', 1, " + "DATE '" + dataEntrega + "')").update();
    }

    @Test
    void retornaOpLiberadaDentroDoPeriodoComDadosDePedidoProdutoECliente() {
        inserirOp(1, "L", "2026-01-20");

        var resultado = repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31));

        assertEquals(1, resultado.size());
        var op = resultado.get(0);
        assertEquals(new OpACustear(1, 100, LocalDate.of(2026, 1, 20), "P1", "Produto 1", 10, "Cliente 10"), op);
    }

    @Test
    void ignoraOpNaoLiberadaEForaDoPeriodo() {
        inserirOp(5, "A", "2026-01-20");

        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31)).isEmpty());
        assertTrue(repository.buscarPorDataEntrega(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31)).isEmpty());
    }

    @Test
    void periodoIncluiAsDatasLimite() {
        inserirOp(7, "L", "2026-01-31");

        assertEquals(1, repository.buscarPorDataEntrega(LocalDate.of(2026, 1, 31), LocalDate.of(2026, 1, 31)).size());
    }
}
