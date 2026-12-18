package br.com.grupoindemetal.listawilson.fila;

import br.com.grupoindemetal.listawilson.op.OpACustear;
import br.com.grupoindemetal.listawilson.op.OpRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FilaService {

    private final FilaRepository filaRepository;
    private final OpRepository opRepository;

    FilaService(FilaRepository filaRepository, OpRepository opRepository) {
        this.filaRepository = filaRepository;
        this.opRepository = opRepository;
    }

    /** Fila em ordem de inclusão, com os dados de cada OP vindos do Sapiens (um único SELECT). */
    public List<ItemFila> listar() {
        var registros = filaRepository.listarAtivas();
        var detalhes = opRepository.buscarPorNumeros(registros.stream().map(RegistroFila::numeroOp).toList())
                .stream()
                .collect(Collectors.toMap(OpACustear::numeroOp, Function.identity(), (primeira, outra) -> primeira));
        return registros.stream()
                .map(r -> new ItemFila(r.numeroOp(), r.liberadaParaProducao(), r.incluidaEm(), detalhes.get(r.numeroOp())))
                .toList();
    }

    public List<Long> numerosNaFila() {
        return filaRepository.numerosAtivos();
    }

    /** Só entram OPs que existem na lista a custear do Sapiens. Devolve os números que estão na fila. */
    public List<Long> incluir(List<Long> numerosOp) {
        var solicitados = new LinkedHashSet<>(numerosOp);
        Map<Long, OpACustear> encontradas = opRepository.buscarPorNumeros(List.copyOf(solicitados)).stream()
                .collect(Collectors.toMap(OpACustear::numeroOp, Function.identity(), (primeira, outra) -> primeira));
        var ausentes = solicitados.stream().filter(n -> !encontradas.containsKey(n)).toList();
        if (!ausentes.isEmpty()) {
            throw new IllegalArgumentException("OP(s) não encontrada(s) para custeio: "
                    + ausentes.stream().map(String::valueOf).collect(Collectors.joining(", ")) + ".");
        }
        solicitados.forEach(filaRepository::incluir);
        return filaRepository.numerosAtivos();
    }

    public void remover(long numeroOp) {
        if (!filaRepository.remover(numeroOp)) {
            throw naoEstaNaFila(numeroOp);
        }
    }

    public void definirLiberada(long numeroOp, boolean liberada) {
        if (!filaRepository.definirLiberada(numeroOp, liberada)) {
            throw naoEstaNaFila(numeroOp);
        }
    }

    private static ResponseStatusException naoEstaNaFila(long numeroOp) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "A OP " + numeroOp + " não está na fila.");
    }
}
