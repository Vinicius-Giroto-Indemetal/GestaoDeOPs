package br.com.grupoindemetal.listawilson.op;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class OpService {

    private final OpRepository repository;

    public OpService(OpRepository repository) {
        this.repository = repository;
    }

    /**
     * Sem número da OP, o período de entrega é obrigatório. Com número da OP, o período passa a ser
     * opcional (mas, se informado, deve vir completo). Componente em branco equivale a não filtrar.
     */
    public List<OpACustear> buscarACustear(FiltroOps filtro) {
        validarNumeroOp(filtro.numeroOp());
        validarPeriodo(filtro);
        if (filtro.larguraMaterial() != null && filtro.larguraMaterial().signum() <= 0) {
            throw new IllegalArgumentException("A largura do material deve ser maior que zero.");
        }
        return repository.buscar(new FiltroOps(filtro.dataEntregaInicio(), filtro.dataEntregaFim(),
                filtro.numeroOp(), normalizar(filtro.codigoComponente()), filtro.larguraMaterial()));
    }

    public List<ComponenteOp> buscarComponentes(long numeroOp) {
        validarNumeroOp(numeroOp);
        return repository.buscarComponentes(numeroOp);
    }

    private static void validarNumeroOp(Long numeroOp) {
        if (numeroOp != null && numeroOp <= 0) {
            throw new IllegalArgumentException("Número da OP inválido.");
        }
    }

    private static void validarPeriodo(FiltroOps filtro) {
        var inicio = filtro.dataEntregaInicio();
        var fim = filtro.dataEntregaFim();
        boolean semPeriodo = inicio == null && fim == null;

        if (semPeriodo && filtro.numeroOp() != null) {
            return;
        }
        if (inicio == null || fim == null) {
            throw new IllegalArgumentException("Informe o período de data de entrega.");
        }
        if (inicio.isAfter(fim)) {
            throw new IllegalArgumentException("A data inicial não pode ser maior que a data final.");
        }
    }

    private static String normalizar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
