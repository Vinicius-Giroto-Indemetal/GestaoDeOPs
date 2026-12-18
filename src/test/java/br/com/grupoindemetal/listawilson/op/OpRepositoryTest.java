package br.com.grupoindemetal.listawilson.op;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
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
        for (String tabela : new String[] {"e900cop", "e900qdo", "e120ipd", "e120ped", "e075pro", "e085cli", "e900cmo", "e012fam"}) {
            jdbc.sql("delete from " + tabela).update();
        }
        jdbc.sql("insert into e075pro (codemp, codpro, despro) values (2, 'P1', 'Produto 1')").update();
        jdbc.sql("insert into e085cli values (10, 'Cliente 10')").update();
        jdbc.sql("insert into e120ped values (2, 1, 100, 10)").update();
    }

    private void inserirOp(long numorp, String situacao, String dataEntrega) {
        jdbc.sql("insert into e900cop values (2, 1, ?, 100, 'P1', ?, '04', 780)").params(numorp, situacao).update();
        jdbc.sql("insert into e900qdo values (2, '04', ?, 'P1', 1)").param(numorp).update();
        jdbc.sql("insert into e120ipd (codemp, codfil, numped, codpro, seqipd, datent) values (2, 1, 100, 'P1', 1, " + "DATE '" + dataEntrega + "')").update();
    }

    /** Mais uma OP no mesmo pedido/item de {@link #inserirOp}, sem duplicar a linha do pedido. */
    private void inserirOutraOpDoMesmoPedido(long numorp, String situacao) {
        jdbc.sql("insert into e900cop values (2, 1, ?, 100, 'P1', ?, '04', 780)").params(numorp, situacao).update();
        jdbc.sql("insert into e900qdo values (2, '04', ?, 'P1', 1)").param(numorp).update();
    }

    @Test
    void retornaOpLiberadaDentroDoPeriodoComDadosDePedidoProdutoECliente() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("update e120ipd set qtdped = 1500, vlrlpr = 12.5").update();

        var resultado = buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null);

        assertEquals(1, resultado.size());
        var op = resultado.get(0);
        assertEquals(new OpACustear(1, 100, LocalDate.of(2026, 1, 20), "P1", "Produto 1", 10, "Cliente 10", BigDecimal.ZERO, null,
                op.quantidadePedido(), op.quantidadeOp(), op.valorItem()), op);
        assertEquals(0, new BigDecimal("1500").compareTo(op.quantidadePedido()));
        assertEquals(0, new BigDecimal("780").compareTo(op.quantidadeOp()));
        assertEquals(0, new BigDecimal("12.5").compareTo(op.valorItem()));
    }

    @Test
    void ignoraOpForaDoPeriodo() {
        inserirOp(5, "L", "2026-01-20");

        assertEquals(1, buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null).size());
        assertTrue(buscar(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31), null, null).isEmpty());
    }

    private List<Long> numerosPorSituacao(String... situacoes) {
        return repository.buscar(new FiltroOps(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null, null, null,
                List.of(situacoes))).stream().map(OpACustear::numeroOp).sorted().toList();
    }

    @Test
    void semSituacaoTrazOpsDeTodasAsSituacoes() {
        inserirOp(1, "L", "2026-01-20");
        inserirOutraOpDoMesmoPedido(2, "A");
        inserirOutraOpDoMesmoPedido(3, "C");

        assertEquals(List.of(1L, 2L, 3L), numerosPorSituacao());
    }

    @Test
    void filtraPorUmaOuMaisSituacoes() {
        inserirOp(1, "L", "2026-01-20");
        inserirOutraOpDoMesmoPedido(2, "A");
        inserirOutraOpDoMesmoPedido(3, "C");

        assertEquals(List.of(1L), numerosPorSituacao("L"));
        assertEquals(List.of(1L, 2L), numerosPorSituacao("L", "A"));
        assertTrue(numerosPorSituacao("F").isEmpty());
    }

    @Test
    void periodoIncluiAsDatasLimite() {
        inserirOp(7, "L", "2026-01-31");

        assertEquals(1, buscar(LocalDate.of(2026, 1, 31), LocalDate.of(2026, 1, 31), null, null).size());
    }
    @Test
    void filtraPorComponenteSemDuplicarAOp() {
        inserirOp(1, "L", "2026-01-20");
        inserirComponente(1, "04", 1, "C1");
        inserirComponente(1, "04", 2, "C2");
        inserirComponente(1, "ART", 1, "C1"); // outra origem com a mesma numeração: não vale

        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);

        assertEquals(1, buscar(inicio, fim, "C1", null).size());
        assertEquals(1, buscar(inicio, fim, "C2", null).size());
        assertTrue(buscar(inicio, fim, "C9", null).isEmpty());
        assertEquals(1, buscar(inicio, fim, null, null).size());
    }

    @Test
    void ignoraComponenteDeOutraOrigemNoFiltro() {
        inserirOp(1, "L", "2026-01-20");
        inserirComponente(1, "ART", 1, "C1");

        assertTrue(buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), "C1", null).isEmpty());
    }

    @Test
    void listaComponentesDaOpOrdenadosPelaSequencia() {
        inserirComponente(7, "04", 2, "C2");
        inserirComponente(7, "04", 1, "C1");
        inserirComponente(7, "ART", 1, "C9");
        inserirComponente(8, "04", 1, "C1");
        jdbc.sql("insert into e012fam values (2, '010', 'BOPP')").update();
        jdbc.sql("insert into e075pro (codemp, codpro, despro, codfam) values (2, 'C1', 'Componente 1', '010')").update();
        jdbc.sql("insert into e075pro (codemp, codpro, despro, codfam) values (2, 'C2', 'Componente 2', '010')").update();
        jdbc.sql("insert into e075pro (codemp, codpro, despro, codfam) values (2, 'C9', 'Componente 9', '010')").update();

        var componentes = repository.buscarComponentes(7);

        assertEquals(List.of(
                new ComponenteOp(1, "C1", "001", "Componente 1", "BOPP", new java.math.BigDecimal("0.02495")),
                new ComponenteOp(2, "C2", "001", "Componente 2", "BOPP", new java.math.BigDecimal("0.02495"))), componentes);
    }

    private void inserirComponente(long numorp, String origem, int seq, String codigo) {
        jdbc.sql("insert into e900cmo (codemp, codori, numorp, seqcmp, codcmp, codder, qtdprv) values (2, ?, ?, ?, ?, '001', 0.02495)").params(origem, numorp, seq, codigo).update();
    }

    @Test
    void naoCruzaQuadroDeOutraOrigemComAMesmaNumeracao() {
        jdbc.sql("insert into e900cop values (2, 1, 1, 100, 'P1', 'L', '04', 780)").update();
        jdbc.sql("insert into e900qdo values (2, 'ART', 1, 'P1', 1)").update();
        jdbc.sql("insert into e120ipd (codemp, codfil, numped, codpro, seqipd, datent) values (2, 1, 100, 'P1', 1, DATE '2026-01-20')").update();

        assertTrue(buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null).isEmpty());
    }

    private void definirMedidasDoProduto(Integer diametro, Integer largura, Integer carreiras, Integer esquerda,
            Integer horizontal) {
        jdbc.sql("update e075pro set usu_diapro = ?, larpro = ?, usu_numcar = ?, usu_tamesq = ?, usu_esphor = ?"
                        + " where codpro = 'P1'")
                .params(diametro, largura, carreiras, esquerda, horizontal)
                .update();
    }

    private BigDecimal larguraDaUnicaOp() {
        var ops = buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null);
        assertEquals(1, ops.size());
        return ops.get(0).larguraMaterial();
    }

    @Test
    void calculaLarguraPorLarguraQuandoNaoHaDiametro() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDoProduto(0, 30, 8, 55, 35); // 30 * 8 + 55 + 35

        assertEquals(0, new BigDecimal("330").compareTo(larguraDaUnicaOp()));
    }

    @Test
    void calculaLarguraPorDiametroQuandoInformado() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDoProduto(10, 999, 3, 5, 7); // 10 * 3 + 5 + 7, ignorando a largura

        assertEquals(0, new BigDecimal("42").compareTo(larguraDaUnicaOp()));
    }

    @Test
    void camposNulosContamComoZeroNaLargura() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDoProduto(null, 30, null, null, 35); // 30 * 0 + 0 + 35

        assertEquals(0, new BigDecimal("35").compareTo(larguraDaUnicaOp()));
    }

    @Test
    void filtraPorLarguraExataDoMaterial() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDoProduto(0, 30, 8, 55, 35);
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);

        assertEquals(1, buscar(inicio, fim, null, new BigDecimal("330")).size());
        assertTrue(buscar(inicio, fim, null, new BigDecimal("331")).isEmpty());
    }

    private List<OpACustear> buscar(LocalDate inicio, LocalDate fim, String componente, BigDecimal largura) {
        return repository.buscar(new FiltroOps(inicio, fim, null, componente, largura, null));
    }

    @Test
    void buscaPorNumeroDaOpSemInformarPeriodo() {
        inserirOp(1, "L", "2026-01-20");

        var porNumero = repository.buscar(new FiltroOps(null, null, 1L, null, null, null));
        assertEquals(1, porNumero.size());
        assertEquals(1, porNumero.get(0).numeroOp());
        assertTrue(repository.buscar(new FiltroOps(null, null, 999L, null, null, null)).isEmpty());
    }

    @Test
    void numeroDaOpTambemRespeitaOsDemaisFiltros() {
        inserirOp(1, "L", "2026-01-20");

        assertTrue(repository.buscar(new FiltroOps(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31), 1L, null, null, null))
                .isEmpty());
        assertEquals(1, repository.buscar(new FiltroOps(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), 1L, null, null, null))
                .size());
    }

    @Test
    void buscaPorNumeroRespeitaASituacaoEscolhida() {
        inserirOp(5, "A", "2026-01-20");

        assertEquals(1, repository.buscar(new FiltroOps(null, null, 5L, null, null, null)).size());
        assertEquals(1, repository.buscar(new FiltroOps(null, null, 5L, null, null, null, List.of("A"))).size());
        assertTrue(repository.buscar(new FiltroOps(null, null, 5L, null, null, null, List.of("L"))).isEmpty());
    }

    @Test
    void listaApenasOpsDaOrigemDeProducao() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("update e900cop set codori = 'ART'").update();
        jdbc.sql("update e900qdo set codori = 'ART'").update();

        assertTrue(buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null).isEmpty());
        assertTrue(repository.buscar(new FiltroOps(null, null, 1L, null, null, null)).isEmpty());
    }

    private void definirMedidasDeMetragem(Integer diametro, Integer altura, Integer espessura, Integer carreiras) {
        jdbc.sql("update e075pro set usu_diapro = ?, altpro = ?, usu_espver = ?, usu_numcar = ? where codpro = 'P1'")
                .params(diametro, altura, espessura, carreiras)
                .update();
    }

    private BigDecimal metrosDaUnicaOp() {
        var ops = buscar(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), null, null);
        assertEquals(1, ops.size());
        return ops.get(0).metrosLineares();
    }

    @Test
    void calculaMetrosLinearesPelaAlturaDoProduto() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDeMetragem(0, 70, 3, 2); // (70 + 3) * 780 / 1000 / 2

        assertEquals(0, new BigDecimal("28.47").compareTo(metrosDaUnicaOp()));
    }

    @Test
    void calculaMetrosLinearesPeloDiametroQuandoInformado() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDeMetragem(100, 999, 4, 2); // (100 + 4) * 780 / 1000 / 2, ignorando a altura

        assertEquals(0, new BigDecimal("40.56").compareTo(metrosDaUnicaOp()));
    }

    @Test
    void metrosLinearesFicamNulosSemCarreirasEEspessuraNulaContaComoZero() {
        inserirOp(1, "L", "2026-01-20");
        definirMedidasDeMetragem(0, 70, 3, 0);
        assertNull(metrosDaUnicaOp());

        definirMedidasDeMetragem(0, 70, null, 1); // 70 * 780 / 1000 / 1
        assertEquals(0, new BigDecimal("54.6").compareTo(metrosDaUnicaOp()));
    }

    @Test
    void filtraPorFilial() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("insert into e900cop values (2, 3, 2, 100, 'P1', 'L', '04', 780)").update();
        jdbc.sql("insert into e900qdo values (2, '04', 2, 'P1', 1)").update();
        jdbc.sql("insert into e120ipd (codemp, codfil, numped, codpro, seqipd, datent) values (2, 3, 100, 'P1', 1, DATE '2026-01-20')").update();
        jdbc.sql("insert into e120ped values (2, 3, 100, 10)").update();
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);

        assertEquals(2, repository.buscar(new FiltroOps(inicio, fim, null, null, null, null)).size());
        var filial3 = repository.buscar(new FiltroOps(inicio, fim, null, null, null, 3));
        assertEquals(1, filial3.size());
        assertEquals(2, filial3.get(0).numeroOp());
    }

    @Test
    void buscaPorNumerosEmQualquerSituacaoRespeitandoEmpresaEOrigem() {
        inserirOp(1, "L", "2026-01-20");
        inserirOutraOpDoMesmoPedido(2, "A");
        jdbc.sql("insert into e900cop values (2, 1, 3, 100, 'P1', 'L', 'ART', 780)").update();

        var ops = repository.buscarPorNumeros(List.of(1L, 2L, 3L, 999L));

        assertEquals(List.of(1L, 2L), ops.stream().map(OpACustear::numeroOp).sorted().toList());
        assertTrue(repository.buscarPorNumeros(List.of()).isEmpty());
    }

    @Test
    void detalheDaOpComPuxadaPorAltura() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("update e075pro set larpro = 70, altpro = 180, usu_espver = 3, usu_numcar = 4, usu_qtdetq = 1000 where codpro = 'P1'").update();
        jdbc.sql("update e900cop set qtdprv = 1980").update();

        var detalhe = repository.buscarDetalhe(1).orElseThrow();

        assertEquals(0, new BigDecimal("70").compareTo(detalhe.largura()));
        assertEquals(0, new BigDecimal("180").compareTo(detalhe.altura()));
        assertEquals(0, new BigDecimal("4").compareTo(detalhe.numeroCarreiras()));
        assertEquals(0, new BigDecimal("1000").compareTo(detalhe.quantidadeEtiquetas()));
        assertEquals(0, new BigDecimal("183").compareTo(detalhe.puxada()));
        assertEquals(0, new BigDecimal("1980").compareTo(detalhe.quantidadePrevista()));
        assertEquals(0, new BigDecimal("280").compareTo(detalhe.larguraMaterial())); // 70 * 4 (sem tamanho de esquadro nem espessura horizontal)
        assertEquals(0, new BigDecimal("90.585").compareTo(detalhe.metrosLineares())); // 183 * 1980 / 1000 / 4
    }

    @Test
    void puxadaPorDiametroIgnoraAlturaENulosContamComoZero() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("update e075pro set usu_diapro = 100, altpro = 999, usu_espver = 4 where codpro = 'P1'").update();
        assertEquals(0, new BigDecimal("104").compareTo(repository.buscarDetalhe(1).orElseThrow().puxada()));

        jdbc.sql("update e075pro set usu_diapro = null, altpro = null, usu_espver = null where codpro = 'P1'").update();
        var semMedidas = repository.buscarDetalhe(1).orElseThrow();
        assertNull(semMedidas.metrosLineares()); // sem carreiras a metragem fica nula
        assertEquals(0, BigDecimal.ZERO.compareTo(semMedidas.puxada()));
        assertNull(semMedidas.largura());
    }

    @Test
    void detalheIgnoraOutraOrigemEOpInexistente() {
        inserirOp(1, "L", "2026-01-20");
        jdbc.sql("update e900cop set codori = 'ART'").update();

        assertTrue(repository.buscarDetalhe(1).isEmpty());
        assertTrue(repository.buscarDetalhe(999).isEmpty());
    }
}
