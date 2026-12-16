# listaWilson

Organiza a lista de O.Ps a custear. Backend e frontend separados; idioma do código de domínio e das mensagens ao usuário: **português** (pt-BR).

## Stack
- **Backend** (raiz): Java 25, Spring Boot 4.1.0, Maven (`./mvnw`), pacote `br.com.grupoindemetal.listawilson`.
- **Frontend** (`frontend/`): React 18 + TypeScript, Vite, React Bootstrap, React Router, Vitest.
- **Deploy**: Docker (`docker-compose.yml`); nginx serve o front e faz proxy de `/api/` ao backend.
- **Banco de dados**: Oracle (Sapiens), configurado em `application.properties` (`spring.datasource.*`). Uso **somente para consulta** (SELECT): nunca fazer INSERT/UPDATE/DELETE/DDL nele. Acesso via `JdbcClient` (SQL com parâmetros nomeados, nunca concatenado). Testes usam H2 em modo Oracle (`src/test/resources`: `schema.sql` com as tabelas mínimas).
- **Senha do banco** em `.env` (`DB_PASSWORD`, não versionado; modelo em `.env.example`).

## Comandos
- Backend: `./mvnw spring-boot:run` · `./mvnw test`
- Frontend: `npm run dev` · `npm run build` (roda `tsc`) · `npm test`

## Arquitetura
- **Backend por feature** (não por camada técnica): cada funcionalidade em seu pacote, ex. `op/` com `OpController`, `OpService`, `OpRepository`, DTOs. Código transversal em `common/` (`ApiResponse`, `GlobalExceptionHandler`).
- Fluxo: Controller (HTTP/validação) → Service (regra de negócio) → Repository (dados). Controller não acessa repository; regra de negócio não fica no controller.
- DTOs de entrada/saída como `record`; nunca expor entidade/modelo de persistência direto.
- Toda resposta usa o envelope `ApiResponse` (`status`, `message`, `data`); erros tratados em `GlobalExceptionHandler` (sem stack trace ao cliente).
- Endpoints sob `/api/<feature>`.
- **Frontend**: `api/` (um arquivo por recurso, usa `http.ts` que já desembrulha `data`), `pages/` (telas/rotas), `components/` (reutilizáveis), tipos junto do módulo que os usa. Componentes pequenos; lógica de dados em hooks (`hooks/`) quando for compartilhada.

## Convenções
- Segredos e URLs de ambiente via variáveis de ambiente, nunca versionados (`.env` está no `.gitignore`).
- Cada feature nova vem com teste (JUnit/MockMvc no back, Vitest no front).
- Nomes de classes/arquivos descritivos; evitar abreviações obscuras e comentários que repetem o código.
- Commits pequenos e focados, mensagens em português no imperativo.

## Convenções definidas ao longo do projeto
- Alterações no SQL de consulta (otimização, filtros, joins) só depois de combinar com o Vinicius; o SQL base veio do Sapiens e deve ser mantido fiel.
- Componentes: o filtro de OPs usa `EXISTS` em `e900cmo` (uma linha por OP, nunca JOIN); a lista de componentes de uma OP é endpoint próprio (`/api/ops/{numeroOp}/componentes`), carregada sob demanda. Numeração de OP repete entre origens (`04` produção, `ART`), então consultas por OP sempre incluem `codori`.
- Componente digitado com máscara `99.999.99999` (`utils/mascaraComponente.ts`); o valor com pontos é enviado à API como está no Sapiens.
- Largura do material (regra do Sapiens, calculada no SQL sobre o produto da OP): `USU_DIAPRO > 0 ? USU_DIAPRO*USU_NUMCAR + USU_TAMESQ + USU_ESPHOR : LARPRO*USU_NUMCAR + USU_TAMESQ + USU_ESPHOR`; campos nulos contam como 0. Filtro por valor exato.
- Ordenação da lista de OPs é feita no front (SQL sem `ORDER BY`): padrão entrega crescente; clique no cabeçalho alterna crescente → decrescente → padrão (`utils/ordenarOps.ts`).
- Datas na API em ISO (`yyyy-MM-dd`); no front, exibir `dd/MM/yyyy` sem passar por `Date` (evita fuso).
- Front: formulário com validação nativa (`required`) + validação de regra (ex.: período) antes de chamar a API.
