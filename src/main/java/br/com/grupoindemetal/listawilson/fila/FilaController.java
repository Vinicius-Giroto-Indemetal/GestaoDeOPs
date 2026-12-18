package br.com.grupoindemetal.listawilson.fila;

import br.com.grupoindemetal.listawilson.common.response.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fila")
public class FilaController {

    private final FilaService service;

    public FilaController(FilaService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<ItemFila>> listar() {
        return ApiResponse.ok(service.listar());
    }

    @GetMapping("/numeros")
    public ApiResponse<List<Long>> numerosNaFila() {
        return ApiResponse.ok(service.numerosNaFila());
    }

    @PostMapping
    public ApiResponse<List<Long>> incluir(@Valid @RequestBody SelecaoFila selecao) {
        return ApiResponse.ok(service.incluir(selecao.numerosOp()));
    }

    @DeleteMapping("/{numeroOp}")
    public ApiResponse<Void> remover(@PathVariable long numeroOp) {
        service.remover(numeroOp);
        return new ApiResponse<>("success", null, null);
    }

    @PostMapping("/liberacao")
    public ApiResponse<Void> liberar(@Valid @RequestBody SelecaoFila selecao) {
        service.liberar(selecao.numerosOp());
        return new ApiResponse<>("success", null, null);
    }
}
