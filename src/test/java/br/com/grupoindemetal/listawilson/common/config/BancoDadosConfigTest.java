package br.com.grupoindemetal.listawilson.common.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class BancoDadosConfigTest {

    @Autowired
    private JdbcClient oracleJdbcClient;

    @Autowired
    @Qualifier("mariaDbJdbcClient")
    private JdbcClient mariaDbJdbcClient;

    @Test
    void mantemOsDoisBancosSeparados() {
        mariaDbJdbcClient.sql("create table if not exists teste_controle (id int)").update();

        Integer noMariaDb = mariaDbJdbcClient.sql("select count(*) from information_schema.tables where table_name = 'TESTE_CONTROLE'")
                .query(Integer.class).single();
        Integer noOracle = oracleJdbcClient.sql("select count(*) from information_schema.tables where table_name = 'TESTE_CONTROLE'")
                .query(Integer.class).single();

        assertThat(noMariaDb).isEqualTo(1);
        assertThat(noOracle).isZero();
    }

    @Test
    void tabelaOpsTemValoresPadraoENumOpUnico() {
        mariaDbJdbcClient.sql("delete from ops").update();
        mariaDbJdbcClient.sql("insert into ops (num_op) values (290249)").update();

        var linha = mariaDbJdbcClient.sql("select liberada_para_producao, ativa, created_at from ops where num_op = 290249")
                .query().singleRow();

        assertThat(linha.get("LIBERADA_PARA_PRODUCAO")).isEqualTo(false);
        assertThat(linha.get("ATIVA")).isEqualTo(true);
        assertThat(linha.get("CREATED_AT")).isNotNull();
        assertThrows(DuplicateKeyException.class,
                () -> mariaDbJdbcClient.sql("insert into ops (num_op) values (290249)").update());
    }
}
