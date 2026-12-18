package br.com.grupoindemetal.listawilson.op;

import br.com.grupoindemetal.listawilson.common.response.ApiResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ops")
public class OpController {

    private final OpService service;

    public OpController(OpService service) {
        this.service = service;
    }

    @GetMapping("/a-custear")
    public ApiResponse<List<OpACustear>> buscarACustear(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataEntregaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataEntregaFim,
            @RequestParam(required = false) Long numeroOp,
            @RequestParam(required = false) String codigoComponente,
            @RequestParam(required = false) BigDecimal larguraMaterial,
            @RequestParam(required = false) Integer codigoFilial,
            @RequestParam(required = false) List<String> situacoes) {
        var filtro = new FiltroOps(dataEntregaInicio, dataEntregaFim, numeroOp, codigoComponente, larguraMaterial,
                codigoFilial, situacoes);
        return ApiResponse.ok(service.buscarACustear(filtro));
    }

    @GetMapping("/{numeroOp}/detalhes")
    public ApiResponse<DetalheOp> buscarDetalhe(@PathVariable long numeroOp) {
        return ApiResponse.ok(service.buscarDetalhe(numeroOp));
    }

    @GetMapping("/{numeroOp}/componentes")
    public ApiResponse<List<ComponenteOp>> buscarComponentes(@PathVariable long numeroOp) {
        return ApiResponse.ok(service.buscarComponentes(numeroOp));
    }
}
