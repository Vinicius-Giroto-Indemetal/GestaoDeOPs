package br.com.grupoindemetal.listawilson.common.config;

import javax.sql.DataSource;

import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;

import com.zaxxer.hikari.HikariDataSource;

/**
 * Dois bancos: Oracle/Sapiens (somente consulta, é o principal) e MariaDB (controle das OPs, leitura e escrita).
 * Quem precisa do MariaDB injeta {@code @Qualifier("mariaDbJdbcClient") JdbcClient}.
 */
@Configuration
public class BancoDadosConfig {

    @Bean
    @Primary
    @ConfigurationProperties("spring.datasource")
    public DataSourceProperties oracleProperties() {
        return new DataSourceProperties();
    }

    @Bean
    @Primary
    @ConfigurationProperties("spring.datasource.hikari")
    public HikariDataSource oracleDataSource(DataSourceProperties oracleProperties) {
        return oracleProperties.initializeDataSourceBuilder().type(HikariDataSource.class).build();
    }

    @Bean
    @ConfigurationProperties("mariadb.datasource")
    public DataSourceProperties mariaDbProperties() {
        return new DataSourceProperties();
    }

    @Bean
    @ConfigurationProperties("mariadb.datasource.hikari")
    public HikariDataSource mariaDbDataSource(@Qualifier("mariaDbProperties") DataSourceProperties mariaDbProperties) {
        return mariaDbProperties.initializeDataSourceBuilder().type(HikariDataSource.class).build();
    }

    /** Só o MariaDB recebe migrations; o Oracle (Sapiens) é somente consulta. */
    @Bean(initMethod = "migrate")
    public Flyway mariaDbFlyway(@Qualifier("mariaDbDataSource") DataSource mariaDbDataSource) {
        return Flyway.configure()
                .dataSource(mariaDbDataSource)
                .locations("classpath:db/migration/mariadb")
                .load();
    }

    @Bean
    @Primary
    public JdbcClient oracleJdbcClient(DataSource oracleDataSource) {
        return JdbcClient.create(oracleDataSource);
    }

    @Bean
    public JdbcClient mariaDbJdbcClient(@Qualifier("mariaDbDataSource") DataSource mariaDbDataSource) {
        return JdbcClient.create(mariaDbDataSource);
    }
}
