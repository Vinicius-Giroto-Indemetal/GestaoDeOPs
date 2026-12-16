package br.com.grupoindemetal.listawilson.op;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class OpService {

    private final OpRepository repository;

    public OpService(OpRepository repository) {
        this.repository = repository;
    }

    /** {@code codigoComponente} é opcional; em branco equivale a não filtrar. */
    public List<OpACustear> buscarACustear(LocalDate dataEntregaInicio, LocalDate dataEntregaFim,
            String codigoComponente) {
        if (dataEntregaInicio == null || dataEntregaFim == null) {
            throw new IllegalArgumentException("Informe o período de data de entrega.");
        }
        if (dataEntregaInicio.isAfter(dataEntregaFim)) {
            throw new IllegalArgumentException("A data inicial não pode ser maior que a data final.");
        }
        return repository.buscarPorDataEntrega(dataEntregaInicio, dataEntregaFim, normalizar(codigoComponente));
    }

    public List<ComponenteOp> buscarComponentes(long numeroOp) {
        if (numeroOp <= 0) {
            throw new IllegalArgumentException("Número da OP inválido.");
        }
        return repository.buscarComponentes(numeroOp);
    }

    private static String normalizar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
