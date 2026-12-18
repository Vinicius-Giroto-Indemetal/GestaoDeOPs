package br.com.grupoindemetal.listawilson.fila;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.grupoindemetal.listawilson.op.OpACustear;
import br.com.grupoindemetal.listawilson.op.OpRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
class FilaControllerTest {

    @Autowired
    private WebApplicationContext context;

    @MockitoBean
    private FilaRepository filaRepository;

    @MockitoBean
    private OpRepository opRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private static OpACustear op(long numero) {
        return new OpACustear(numero, 100, LocalDate.of(2026, 1, 20), "P1", "Produto 1", 10, "Cliente 10",
                new BigDecimal("330"), new BigDecimal("28.47"), null, null, null);
    }

    @Test
    void listaAFilaComDetalhes() throws Exception {
        when(filaRepository.listarAtivas())
                .thenReturn(List.of(new RegistroFila(7, true, LocalDateTime.of(2026, 1, 5, 8, 30))));
        when(opRepository.buscarPorNumeros(List.of(7L))).thenReturn(List.of(op(7)));

        mockMvc.perform(get("/api/fila"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].numeroOp").value(7))
                .andExpect(jsonPath("$.data[0].liberadaParaProducao").value(true))
                .andExpect(jsonPath("$.data[0].incluidaEm").value("2026-01-05T08:30:00"))
                .andExpect(jsonPath("$.data[0].detalhes.nomeCliente").value("Cliente 10"));
    }

    @Test
    void incluiOpsEDevolveOsNumerosNaFila() throws Exception {
        when(opRepository.buscarPorNumeros(List.of(7L))).thenReturn(List.of(op(7)));
        when(filaRepository.numerosAtivos()).thenReturn(List.of(7L));

        mockMvc.perform(post("/api/fila").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[7]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0]").value(7));
    }

    @Test
    void rejeitaInclusaoSemNumerosOuComNumeroInvalido() throws Exception {
        mockMvc.perform(post("/api/fila").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[]}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/fila").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[0]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void removeOpDaFila() throws Exception {
        when(filaRepository.remover(7)).thenReturn(true);

        mockMvc.perform(delete("/api/fila/7")).andExpect(status().isOk());
    }

    @Test
    void liberaEmLoteEValidaOsNumeros() throws Exception {
        when(filaRepository.numerosAtivos()).thenReturn(List.of(7L, 8L));

        mockMvc.perform(post("/api/fila/liberacao").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[7,8]}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/fila/liberacao").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[9]}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/fila/liberacao").contentType(MediaType.APPLICATION_JSON).content("{\"numerosOp\":[]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void opForaDaFilaRetornaErro() throws Exception {
        mockMvc.perform(delete("/api/fila/99")).andExpect(status().isNotFound());
    }
}
