package br.com.grupoindemetal.listawilson.fila;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class FilaRepositoryTest {

    @Autowired
    private FilaRepository repository;

    @Autowired
    @Qualifier("mariaDbJdbcClient")
    private JdbcClient mariaDb;

    @BeforeEach
    void limpar() {
        mariaDb.sql("delete from ops").update();
    }

    @Test
    void incluiNaOrdemDeInclusaoEIgnoraOpJaNaFila() {
        repository.incluir(30);
        repository.incluir(10);
        repository.incluir(20);
        repository.incluir(10);

        assertEquals(List.of(30L, 10L, 20L), repository.numerosAtivos());
        assertEquals(3, mariaDb.sql("select count(*) from ops").query(Integer.class).single());
    }

    @Test
    void removerMantemHistoricoETiraDaFila() {
        repository.incluir(10);
        repository.definirLiberada(10, true);

        assertTrue(repository.remover(10));

        assertTrue(repository.listarAtivas().isEmpty());
        assertEquals(1, mariaDb.sql("select count(*) from ops where num_op = 10 and ativa = false and liberada_para_producao = false")
                .query(Integer.class).single());
        assertFalse(repository.remover(10));
    }

    @Test
    void reincluirReativaALinhaEVaiParaOFimDaFila() throws InterruptedException {
        repository.incluir(10);
        Thread.sleep(5);
        repository.incluir(20);
        repository.remover(10);
        Thread.sleep(1100);
        repository.incluir(10);

        assertEquals(List.of(20L, 10L), repository.numerosAtivos());
        assertEquals(2, mariaDb.sql("select count(*) from ops").query(Integer.class).single());
        assertFalse(repository.listarAtivas().get(1).liberadaParaProducao());
    }

    @Test
    void liberaApenasOpQueEstaNaFila() {
        repository.incluir(10);

        assertTrue(repository.definirLiberada(10, true));
        assertTrue(repository.listarAtivas().get(0).liberadaParaProducao());
        assertTrue(repository.definirLiberada(10, false));
        assertFalse(repository.listarAtivas().get(0).liberadaParaProducao());
        assertFalse(repository.definirLiberada(99, true));
    }
}
