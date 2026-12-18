package br.com.grupoindemetal.listawilson.fila;

import java.util.Collection;
import java.util.List;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Fila de OPs no MariaDB (tabela {@code ops}): na fila = {@code ativa}. Ordem de inclusão = created_at, id. */
@Repository
class FilaRepository {

    private final JdbcClient jdbc;

    FilaRepository(@Qualifier("mariaDbJdbcClient") JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<RegistroFila> listarAtivas() {
        return jdbc.sql("""
                select num_op, liberada_para_producao, created_at
                from ops
                where ativa = true
                order by created_at, id""")
                .query((rs, rowNum) -> new RegistroFila(
                        rs.getLong("num_op"),
                        rs.getBoolean("liberada_para_producao"),
                        rs.getTimestamp("created_at").toLocalDateTime()))
                .list();
    }

    List<Long> numerosAtivos() {
        return listarAtivas().stream().map(RegistroFila::numeroOp).toList();
    }

    /** Inclui no fim da fila. OP já na fila é ignorada; OP removida antes é reativada. */
    void incluir(long numeroOp) {
        int reativadas = jdbc.sql("""
                update ops
                set ativa = true, liberada_para_producao = false, created_at = current_timestamp
                where num_op = :numeroOp and ativa = false""")
                .param("numeroOp", numeroOp)
                .update();
        if (reativadas > 0) {
            return;
        }
        try {
            jdbc.sql("insert into ops (num_op) values (:numeroOp)").param("numeroOp", numeroOp).update();
        } catch (DuplicateKeyException jaNaFila) {
            // já estava ativa: nada a fazer
        }
    }

    /** A linha fica como histórico (ativa = false). Retorna false se a OP não estava na fila. */
    boolean remover(long numeroOp) {
        return jdbc.sql("""
                update ops set ativa = false, liberada_para_producao = false
                where num_op = :numeroOp and ativa = true""")
                .param("numeroOp", numeroOp)
                .update() > 0;
    }

    /** Libera de uma vez (instrução única, atômica) as OPs ativas da lista; retorna quantas linhas foram alteradas. */
    int liberar(Collection<Long> numerosOp) {
        return jdbc.sql("update ops set liberada_para_producao = true where ativa = true and num_op in (:numerosOp)")
                .param("numerosOp", numerosOp)
                .update();
    }
}
