package br.com.grupoindemetal.listawilson.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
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
}
