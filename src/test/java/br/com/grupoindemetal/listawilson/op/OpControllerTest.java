package br.com.grupoindemetal.listawilson.op;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
class OpControllerTest {

    @Autowired
    private WebApplicationContext context;

    @MockitoBean
    private OpRepository repository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void retornaOpsDoPeriodo() throws Exception {
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);
        when(repository.buscar(new FiltroOps(inicio, fim, null, null, null, null)))
                .thenReturn(List.of(new OpACustear(1, 100, inicio, "P1", "Produto 1", 10, "Cliente 10", new BigDecimal("330"), new BigDecimal("28.47"), null, null, null)));

        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "2026-01-01")
                        .param("dataEntregaFim", "2026-01-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data[0].numeroOp").value(1))
                .andExpect(jsonPath("$.data[0].dataEntrega").value("2026-01-01"))
                .andExpect(jsonPath("$.data[0].nomeCliente").value("Cliente 10"))
                .andExpect(jsonPath("$.data[0].larguraMaterial").value(330));
    }

    @Test
    void exigeAsDuasDatas() throws Exception {
        mockMvc.perform(get("/api/ops/a-custear").param("dataEntregaInicio", "2026-01-01"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"));
    }

    @Test
    void rejeitaDataInvalida() throws Exception {
        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "01/01/2026")
                        .param("dataEntregaFim", "2026-01-31"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejeitaPeriodoInvertido() throws Exception {
        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "2026-02-01")
                        .param("dataEntregaFim", "2026-01-31"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("A data inicial não pode ser maior que a data final."));
    }
    @Test
    void repassaOFiltroDeComponente() throws Exception {
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);
        when(repository.buscar(new FiltroOps(inicio, fim, null, "C1", null, null))).thenReturn(List.of());

        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "2026-01-01")
                        .param("dataEntregaFim", "2026-01-31")
                        .param("codigoComponente", "C1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void retornaComponentesDaOp() throws Exception {
        when(repository.buscarComponentes(290249))
                .thenReturn(List.of(new ComponenteOp(1, "C1", "001", "Componente 1", "BOPP", new java.math.BigDecimal("0.02495"))));

        mockMvc.perform(get("/api/ops/290249/componentes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].codigoComponente").value("C1"))
                .andExpect(jsonPath("$.data[0].descricao").value("Componente 1"))
                .andExpect(jsonPath("$.data[0].familia").value("BOPP"))
                .andExpect(jsonPath("$.data[0].quantidadePrevista").value(0.02495));
    }

    @Test
    void rejeitaNumeroDeOpNaoNumerico() throws Exception {
        mockMvc.perform(get("/api/ops/abc/componentes")).andExpect(status().isBadRequest());
    }

    @Test
    void repassaALarguraDoMaterial() throws Exception {
        var inicio = LocalDate.of(2026, 1, 1);
        var fim = LocalDate.of(2026, 1, 31);
        when(repository.buscar(new FiltroOps(inicio, fim, null, null, new BigDecimal("330.5"), null))).thenReturn(List.of());

        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "2026-01-01")
                        .param("dataEntregaFim", "2026-01-31")
                        .param("larguraMaterial", "330.5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void rejeitaLarguraDoMaterialNaoNumerica() throws Exception {
        mockMvc.perform(get("/api/ops/a-custear")
                        .param("dataEntregaInicio", "2026-01-01")
                        .param("dataEntregaFim", "2026-01-31")
                        .param("larguraMaterial", "abc"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void buscaPorNumeroDaOpSemPeriodo() throws Exception {
        when(repository.buscar(new FiltroOps(null, null, 290249L, null, null, null)))
                .thenReturn(List.of(new OpACustear(290249, 100, LocalDate.of(2026, 1, 1), "P1", "Produto 1", 10,
                        "Cliente 10", new BigDecimal("330"), new BigDecimal("28.47"), null, null, null)));

        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "290249"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].numeroOp").value(290249));
    }

    @Test
    void rejeitaNumeroDaOpNaoNumericoNaBusca() throws Exception {
        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "abc")).andExpect(status().isBadRequest());
    }

    @Test
    void repassaFilialEscolhida() throws Exception {
        when(repository.buscar(new FiltroOps(null, null, 7L, null, null, 3))).thenReturn(List.of());

        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "7").param("codigoFilial", "3"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "7").param("codigoFilial", "2"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void repassaSituacoesEscolhidas() throws Exception {
        when(repository.buscar(new FiltroOps(null, null, 7L, null, null, null, List.of("L", "A")))).thenReturn(List.of());

        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "7").param("situacoes", "L", "A"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/ops/a-custear").param("numeroOp", "7").param("situacoes", "X"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void retornaDetalheDaOp() throws Exception {
        when(repository.buscarDetalhe(289950)).thenReturn(java.util.Optional.of(new DetalheOp(289950, new BigDecimal("70"),
                new BigDecimal("180"), new BigDecimal("4"), new BigDecimal("1000"), new BigDecimal("183"), new BigDecimal("1980"), new BigDecimal("330"), new BigDecimal("90.585"))));

        mockMvc.perform(get("/api/ops/289950/detalhes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.puxada").value(183))
                .andExpect(jsonPath("$.data.quantidadePrevista").value(1980))
                .andExpect(jsonPath("$.data.numeroCarreiras").value(4))
                .andExpect(jsonPath("$.data.metrosLineares").value(90.585))
                .andExpect(jsonPath("$.data.larguraMaterial").value(330));
        mockMvc.perform(get("/api/ops/1/detalhes")).andExpect(status().isNotFound());
    }
}
