package br.com.grupoindemetal.listawilson.op;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Consulta somente leitura no Oracle (Sapiens). Nunca executar escrita aqui. */
@Repository
public class OpRepository {

    private static final int EMPRESA = 2;
    /** Origem das OPs listadas e dos componentes; origens diferentes compartilham a numeração de OP. */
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

    /** Puxada (regra do Sapiens): diâmetro ou altura do produto, mais a espessura do verniz. Nulos contam como 0. */
    private static final String PUXADA = """
            case when nvl(pro.usu_diapro, 0) > 0
                then pro.usu_diapro + nvl(pro.usu_espver, 0)
                else nvl(pro.altpro, 0) + nvl(pro.usu_espver, 0)
            end""";

    /**
     * Metros lineares da OP (regra do Sapiens): puxada vezes a quantidade prevista (mm para m) dividido pelo
     * número de carreiras. Carreiras 0 ou nulo gera nulo.
     */
    private static final String METROS_LINEARES =
            "(" + PUXADA + ") * nvl(cop.qtdprv, 0) / 1000 / nullif(pro.usu_numcar, 0)";

    private static final String SQL_DETALHE_DA_OP = """
            select cop.numorp, pro.larpro, pro.altpro, pro.usu_numcar, pro.usu_qtdetq, cop.qtdprv,
                %s as puxada,
                %s as larguramat,
                %s as metroslin
            from e900cop cop
                inner join e075pro pro
                    on pro.codemp = cop.codemp
                    and pro.codpro = cop.codpro
            where cop.codemp = :empresa
                and cop.codori = :origem
                and cop.numorp = :numeroOp
            """.formatted(PUXADA, LARGURA_MATERIAL, METROS_LINEARES);

    private static final String SQL_OPS_A_CUSTEAR = """
            select
                cop.numorp, ipd.numped, ipd.datent, pro.codpro, pro.despro, ped.codcli, cli.nomcli,
                ipd.qtdped, cop.qtdprv, ipd.vlrlpr,
                %s as larguramat,
                %s as metroslin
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
                and cop.codori = :origem
            """.formatted(LARGURA_MATERIAL, METROS_LINEARES);

    private static final String FILTRO_SITUACAO = "and cop.sitorp in (:situacoes)\n";

    private static final String FILTRO_PERIODO = "and ipd.datent between :dataInicio and :dataFim\n";

    private static final String FILTRO_FILIAL = "and cop.codfil = :codigoFilial\n";

    private static final String FILTRO_NUMEROS_OP = "and cop.numorp in (:numerosOp)\n";

    private static final String FILTRO_NUMERO_OP = "and cop.numorp = :numeroOp\n";

    private static final String FILTRO_COMPONENTE = """
                and exists (
                    select 1 from e900cmo cmo
                    where cmo.codemp = cop.codemp
                        and cmo.codori = cop.codori
                        and cmo.numorp = cop.numorp
                        and cmo.codcmp = :codigoComponente)
            """;

    private static final String FILTRO_LARGURA = "and (" + LARGURA_MATERIAL + ") = :larguraMaterial\n";

    private static final String SQL_COMPONENTES_DA_OP = """
            select
                cmo.seqcmp, cmo.codcmp, cmo.codder, pro.despro, fam.desfam, cmo.qtdprv
            from e900cmo cmo
                inner join e075pro pro
                    on pro.codpro = cmo.codcmp
                    and pro.codemp = cmo.codemp
                inner join e012fam fam
                    on fam.codemp = cmo.codemp
                    and fam.codfam = pro.codfam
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

    /**
     * Cada filtro presente (não nulo) acrescenta sua condição ao SQL; os valores sempre vão por parâmetro.
     * O resultado vem sem ordenação definida; quem ordena é o front.
     */
    public List<OpACustear> buscar(FiltroOps filtro) {
        var sql = new StringBuilder(SQL_OPS_A_CUSTEAR);
        Map<String, Object> params = new HashMap<>();
        params.put("empresa", EMPRESA);
        params.put("origem", ORIGEM_PRODUCAO);

        if (!filtro.situacoes().isEmpty()) {
            sql.append(FILTRO_SITUACAO);
            params.put("situacoes", filtro.situacoes());
        }
        if (filtro.codigoFilial() != null) {
            sql.append(FILTRO_FILIAL);
            params.put("codigoFilial", filtro.codigoFilial());
        }
        if (filtro.numeroOp() != null) {
            sql.append(FILTRO_NUMERO_OP);
            params.put("numeroOp", filtro.numeroOp());
        }
        if (filtro.dataEntregaInicio() != null && filtro.dataEntregaFim() != null) {
            sql.append(FILTRO_PERIODO);
            params.put("dataInicio", filtro.dataEntregaInicio());
            params.put("dataFim", filtro.dataEntregaFim());
        }
        if (filtro.codigoComponente() != null) {
            sql.append(FILTRO_COMPONENTE);
            params.put("codigoComponente", filtro.codigoComponente());
        }
        if (filtro.larguraMaterial() != null) {
            sql.append(FILTRO_LARGURA);
            params.put("larguraMaterial", filtro.larguraMaterial());
        }

        return jdbc.sql(sql.toString())
                .params(params)
                .query(this::mapearOp)
                .list();
    }

    private OpACustear mapearOp(ResultSet rs, int rowNum) throws SQLException {
        return new OpACustear(
                rs.getLong("numorp"),
                rs.getLong("numped"),
                rs.getDate("datent").toLocalDate(),
                rs.getString("codpro"),
                rs.getString("despro"),
                rs.getLong("codcli"),
                rs.getString("nomcli"),
                rs.getBigDecimal("larguramat"),
                rs.getBigDecimal("metroslin"),
                rs.getBigDecimal("qtdped"),
                rs.getBigDecimal("qtdprv"),
                rs.getBigDecimal("vlrlpr"));
    }


    /** As mesmas regras base da lista a custear (empresa, origem), em qualquer situação, restritas aos números informados. */
    public List<OpACustear> buscarPorNumeros(Collection<Long> numerosOp) {
        if (numerosOp.isEmpty()) {
            return List.of();
        }
        return jdbc.sql(SQL_OPS_A_CUSTEAR + FILTRO_NUMEROS_OP)
                .param("empresa", EMPRESA)
                .param("origem", ORIGEM_PRODUCAO)
                .param("numerosOp", numerosOp)
                .query(this::mapearOp)
                .list();
    }

    public Optional<DetalheOp> buscarDetalhe(long numeroOp) {
        return jdbc.sql(SQL_DETALHE_DA_OP)
                .param("empresa", EMPRESA)
                .param("origem", ORIGEM_PRODUCAO)
                .param("numeroOp", numeroOp)
                .query((rs, rowNum) -> new DetalheOp(
                        rs.getLong("numorp"),
                        rs.getBigDecimal("larpro"),
                        rs.getBigDecimal("altpro"),
                        rs.getBigDecimal("usu_numcar"),
                        rs.getBigDecimal("usu_qtdetq"),
                        rs.getBigDecimal("puxada"),
                        rs.getBigDecimal("qtdprv"),
                        rs.getBigDecimal("larguramat"),
                        rs.getBigDecimal("metroslin")))
                .optional();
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
                        rs.getString("despro"),
                        rs.getString("desfam"),
                        rs.getBigDecimal("qtdprv")))
                .list();
    }
}
