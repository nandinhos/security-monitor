# Sentinel CVE · Security Monitor

Monitor agnóstico de vulnerabilidades (CVEs) construído com **Laravel 12 + Inertia + React + Docker Sail (PostgreSQL 18, Redis, Mailpit)** seguindo a linguagem visual **Soft Glass UI** (`docs/DESIGN.md`).

- **Varredura automática e somente leitura (`:ro`)**: lê qualquer pasta de projetos configurada no `.env`, detecta stacks e versões exatas e nunca altera arquivos dos projetos monitorados.
- **Resolução sem falso positivo**: um alerta só passa a `resolved` quando uma nova varredura real confirma que a vulnerabilidade não existe mais, registrando o histórico auditável em `docs/experience.md`.
- **Notificações**: e-mail automático via **Mailpit** (`:13825` em dev); suporte a **Telegram** reservado no backlog (`config/sentinel.php`).

## Configuração rápida (Docker Sail)

1. Copie o ambiente e defina as variáveis do seu host:

```bash
cp .env.example .env
```

Defina no `.env`:
- `SENTINEL_HOST_PROJECTS_PATH`: caminho absoluto da pasta de projetos no host (montada em `:ro` no container)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: credenciais do administrador local (usado em `local`/`testing`)
- Portas altas padrão sem conflito (`APP_PORT=13080`, `VITE_PORT=13173`, `FORWARD_DB_PORT=13432`, `FORWARD_REDIS_PORT=13379`, `FORWARD_MAILPIT_PORT=13025`, `FORWARD_MAILPIT_DASHBOARD_PORT=13825`)

2. Garanta permissão de leitura na pasta de projetos do host para que o container possa ler os manifestos em modo `:ro`.

3. Suba o ambiente, rode as migrações, crie o admin local e compile os ativos:

```bash
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
./vendor/bin/sail artisan db:seed
npm install && npm run build
```

4. Execute uma varredura manual (ou agende o Laravel Scheduler para execução diária às `08:00`):

```bash
./vendor/bin/sail artisan sentinel:scan --notify
```

## Endpoints e artefatos

- Aplicação: `http://localhost:13080` (redireciona visitantes para `/login`)
- Mailpit: `http://localhost:13825`
- Design System HTML: `docs/design-system.html`
- Histórico de resoluções verificadas: `docs/experience.md`
- MCP local do projeto (**Laravel Boost**): `.mcp.json` (`./vendor/bin/sail artisan boost:mcp`)

## Testes

```bash
./vendor/bin/sail artisan test
```
