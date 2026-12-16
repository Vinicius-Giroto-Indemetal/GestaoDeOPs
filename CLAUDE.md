# listaWilson

Organiza a lista de O.Ps a custear. Backend e frontend separados; idioma do código de domínio e das mensagens ao usuário: **português** (pt-BR).

## Stack
- **Backend** (raiz): Java 25, Spring Boot 4.1.0, Maven (`./mvnw`), pacote `br.com.grupoindemetal.listawilson`.
- **Frontend** (`frontend/`): React 18 + TypeScript, Vite, React Bootstrap, React Router, Vitest.
- **Deploy**: Docker (`docker-compose.yml`); nginx serve o front e faz proxy de `/api/` ao backend.
- Banco de dados: ainda não definido (sem JDBC/JPA no `pom.xml` até decidirmos).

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
<!-- Acrescentar aqui conforme formos decidindo. -->
