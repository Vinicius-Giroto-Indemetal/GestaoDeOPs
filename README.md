# Lista de OPs a custear

Organização da lista de O.Ps a custear. Backend e frontend separados.

## Rodar
- Backend: `./mvnw spring-boot:run` (porta 8080)
- Frontend: `cd frontend && npm install && npm run dev` (porta 3000, proxy `/api` → backend)
- Tudo via Docker: `docker compose up --build` (frontend em http://localhost:3000)

## Testes
- `./mvnw test` e `cd frontend && npm test`

Convenções do projeto: ver [CLAUDE.md](CLAUDE.md).
