package br.com.grupoindemetal.listawilson.op;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Consulta somente leitura no Oracle (Sapiens). Nunca executar escrita aqui. */
@Repository
public class OpRepository {

    private static final int EMPRESA = 2;
    private static final String SITUACAO_LIBERADA = "L";
    /** Origem das OPs de produção; origens diferentes compartilham a numeração de OP. */
    private static final String ORIGEM_PRODUCAO = "04";

    /**
     * Largura total do material (regra do Sapiens): por diâmetro quando USU_DIAPRO > 0, senão por largura.
     * Valores nulos contam como zero.
     */
    private static final String LARGURA_MATERIAL = """
            case when nvl(pro.usu_diapro, 0) > 0
                then pro.usu_diapro * nvl(pro.usu_numcar, 0) + nvl(pro.usu_tamesq, 0) + nvl(pro.usu_esphor, 0)
                else nvl(pro.larpro, 0) * nvl(pro.usu_numcar, 0) + nvl(pro.usu_tamesq, 0) + nvl(pro.usu_esphor, 0)
            end""";

    private static final String SQL_OPS_A_CUSTEAR = """
            select
                cop.numorp, ipd.numped, ipd.datent, pro.codpro, pro.despro, ped.codcli, cli.nomcli,
                %s as larguramat
            from e900cop cop
                inner join e900qdo qdo
                    on qdo.codemp = cop.codemp
                    and qdo.codori = cop.codori
                    and qdo.numorp = cop.numorp
                    and qdo.codpro = cop.codpro
                inner join e120ipd ipd
                    on ipd.codemp = cop.codemp
                    and ipd.codfil = cop.codfil
                    and ipd.numped = cop.numped
                    and ipd.codpro = cop.codpro
                    and ipd.seqipd = qdo.seqipd
                inner join e120ped ped
                    on ped.codemp = cop.codemp
                    and ped.codfil = cop.codfil
                    and ped.numped = cop.numped
                inner join e075pro pro
                    on pro.codpro = cop.codpro
                    and pro.codemp = cop.codemp
                inner join e085cli cli
                    on cli.codcli = ped.codcli
            where
                cop.codemp = :empresa
                and cop.sitorp = :situacao
                and ipd.datent between :dataInicio and :dataFim
            """.formatted(LARGURA_MATERIAL);

    private static final String FILTRO_COMPONENTE = """
                and exists (
                    select 1 from e900cmo cmo
                    where cmo.codemp = cop.codemp
                        and cmo.codori = cop.codori
                        and cmo.numorp = cop.numorp
                        and cmo.codcmp = :codigoComponente)
            """;

    private static final String FILTRO_LARGURA = "and (" + LARGURA_MATERIAL + ") = :larguraMaterial\n";

    private static final String ORDENACAO = "order by ipd.datent";

    private static final String SQL_COMPONENTES_DA_OP = """
            select
                cmo.seqcmp, cmo.codcmp, cmo.codder, pro.despro
            from e900cmo cmo
                inner join e075pro pro
                    on pro.codpro = cmo.codcmp
                    and pro.codemp = cmo.codemp
            where
                cmo.codemp = :empresa
                and cmo.codori = :origem
                and cmo.numorp = :numeroOp
            order by cmo.seqcmp
            """;

    private final JdbcClient jdbc;

    public OpRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Filtros opcionais: {@code codigoComponente} e {@code larguraMaterial} nulos não filtram. */
    public List<OpACustear> buscarPorDataEntrega(LocalDate dataInicio, LocalDate dataFim,
            String codigoComponente, BigDecimal larguraMaterial) {
        boolean filtraComponente = codigoComponente != null;
        boolean filtraLargura = larguraMaterial != null;
        String sql = SQL_OPS_A_CUSTEAR
                + (filtraComponente ? FILTRO_COMPONENTE : "")
                + (filtraLargura ? FILTRO_LARGURA : "")
                + ORDENACAO;

        var consulta = jdbc.sql(sql)
                .param("empresa", EMPRESA)
                .param("situacao", SITUACAO_LIBERADA)
                .param("dataInicio", dataInicio)
                .param("dataFim", dataFim);
        if (filtraComponente) {
            consulta = consulta.param("codigoComponente", codigoComponente);
        }
        if (filtraLargura) {
            consulta = consulta.param("larguraMaterial", larguraMaterial);
        }
        return consulta
                .query((rs, rowNum) -> new OpACustear(
                        rs.getLong("numorp"),
                        rs.getLong("numped"),
                        rs.getDate("datent").toLocalDate(),
                        rs.getString("codpro"),
                        rs.getString("despro"),
                        rs.getLong("codcli"),
                        rs.getString("nomcli"),
                        rs.getBigDecimal("larguramat")))
                .list();
    }

    public List<ComponenteOp> buscarComponentes(long numeroOp) {
        return jdbc.sql(SQL_COMPONENTES_DA_OP)
                .param("empresa", EMPRESA)
                .param("origem", ORIGEM_PRODUCAO)
                .param("numeroOp", numeroOp)
                .query((rs, rowNum) -> new ComponenteOp(
                        rs.getInt("seqcmp"),
                        rs.getString("codcmp"),
                        rs.getString("codder"),
                        rs.getString("despro")))
                .list();
    }
}
