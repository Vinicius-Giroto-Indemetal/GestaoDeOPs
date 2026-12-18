# listaWilson

Organiza a lista de O.Ps a custear. Backend e frontend separados; idioma do código de domínio e das mensagens ao usuário: **português** (pt-BR).

## Stack
- **Backend** (raiz): Java 25, Spring Boot 4.1.0, Maven (`./mvnw`), pacote `br.com.grupoindemetal.listawilson`.
- **Frontend** (`frontend/`): React 18 + TypeScript, Vite, React Bootstrap, React Router, Vitest.
- **Deploy**: Docker (`docker-compose.yml`); nginx serve o front e faz proxy de `/api/` ao backend.
- **Banco de dados**: Oracle (Sapiens), configurado em `application.properties` (`spring.datasource.*`). Uso **somente para consulta** (SELECT): nunca fazer INSERT/UPDATE/DELETE/DDL nele. Acesso via `JdbcClient` (SQL com parâmetros nomeados, nunca concatenado). Testes usam H2 em modo Oracle (`src/test/resources`: `schema.sql` com as tabelas mínimas).
- **MariaDB** (controle das OPs): leitura e escrita, configurado por `MARIADB_*` no `.env` (`mariadb.datasource.*`). Acesso pelo bean `("mariaDbJdbcClient") JdbcClient`; o `JdbcClient` sem qualifier é o do Oracle. Configuração dos dois em `common/config/BancoDadosConfig`. O esquema do MariaDB muda só por migration Flyway em `src/main/resources/db/migration/mariadb` (nunca editar uma já aplicada: criar a próxima `V<n>__...`); o Oracle nunca recebe migration.
- **Senha do banco** em `.env` (`DB_PASSWORD`, não versionado; modelo em `.env.example`). Senhas: `DB_PASSWORD` (Oracle) e `MARIADB_PASSWORD`.

## Comandos
- Backend: `./mvnw spring-boot:run` · `./mvnw test`
- Frontend: `npm run dev` · `npm run build` (roda `tsc`) · `npm test`

## Arquitetura
- **Backend por feature** (não por camada técnica): cada funcionalidade em seu pacote, ex. `op/` com `OpController`, `OpService`, `OpRepository`, DTOs. Código transversal em `common/` (`ApiResponse`, `GlobalExceptionHandler`).
- Fluxo: Controller (HTTP/validação) → Service (regra de negócio) → Repository (dados). Controller não acessa repository; regra de negócio não fica no controller.
- DTOs de entrada/saída como `record`; nunca expor entidade/modelo de persistência direto.
- Toda resposta usa o envelope `ApiResponse` (`status`, `message`, `data`); erros tratados em `GlobalExceptionHandler` (sem stack trace ao cliente).
- Endpoints sob `/api/<feature>`.
- **Visual**: cores, tipografia (Archivo variável), espaço e raios vêm só de `frontend/src/styles/tokens.css`; ciano = liberada, magenta = entrega atrasada, amarelo = pendente (nunca decoração) e o status nunca aparece só por cor. A tira na borda esquerda de cada linha codifica o status.
- **Frontend**: `api/` (um arquivo por recurso, usa `http.ts` que já desembrulha `data`), `pages/` (telas/rotas), `components/` (reutilizáveis), tipos junto do módulo que os usa. Componentes pequenos; lógica de dados em hooks (`hooks/`) quando for compartilhada.

## Convenções
- Segredos e URLs de ambiente via variáveis de ambiente, nunca versionados (`.env` está no `.gitignore`).
- Cada feature nova vem com teste (JUnit/MockMvc no back, Vitest no front).
- Nomes de classes/arquivos descritivos; evitar abreviações obscuras e comentários que repetem o código.
- Commits pequenos e focados, mensagens em português no imperativo.

## Convenções definidas ao longo do projeto
- Alterações no SQL de consulta (otimização, filtros, joins) só depois de combinar com o Vinicius; o SQL base veio do Sapiens e deve ser mantido fiel.
- Filial (`E900COP.CODFIL`): filtro opcional, só 1 ou 3 são válidas; sem escolha, traz todas.
- Fila de OPs (tabela `ops` no MariaDB): "na fila" = `ativa`; remover só desativa (a linha fica de histórico) e reincluir reativa indo para o fim; ordem de inclusão = `created_at, id`. Os dados exibidos de cada OP vêm do Oracle por número da OP. Liberar para produção é em lote (`POST /api/fila/liberacao`, instrução única) e as ações que gravam no MariaDB (incluir, liberar, remover) usam o pop-up bloqueante "Processando...".
- Componentes: o filtro de OPs usa `EXISTS` em `e900cmo` (uma linha por OP, nunca JOIN); a lista de componentes de uma OP é endpoint próprio (`/api/ops/{numeroOp}/componentes`), carregada sob demanda. Numeração de OP repete entre origens (`04` produção, `ART`), então consultas por OP sempre incluem `codori`.
- Largura do material (regra do Sapiens, calculada no SQL sobre o produto da OP): `USU_DIAPRO > 0 ? USU_DIAPRO*USU_NUMCAR + USU_TAMESQ + USU_ESPHOR : LARPRO*USU_NUMCAR + USU_TAMESQ + USU_ESPHOR`; campos nulos contam como 0. Filtro por valor exato.
- Metros lineares da OP (regra do Sapiens, SQL sobre o produto da OP): `((USU_DIAPRO > 0 ? USU_DIAPRO : ALTPRO) + USU_ESPVER) * E900COP.QTDPRV / 1000 / USU_NUMCAR`; nulos contam como 0 e carreiras zero resulta em nulo.
- Puxada da OP (regra do Sapiens): `(USU_DIAPRO > 0 ? USU_DIAPRO : ALTPRO) + USU_ESPVER`, nulos como 0; os detalhes da OP (dimensões, carreiras, etiquetas, puxada, quantidade) também são endpoint sob demanda (`/api/ops/{numeroOp}/detalhes`).
- Datas na API em ISO (`yyyy-MM-dd`); no front, exibir `dd/MM/yyyy` sem passar por `Date` (evita fuso).
