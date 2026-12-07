# LuxLifting — плагин для ИИ-агентов

Подключает Claude Code или Codex к админке luxlifting.eu по MCP: товары, тексты, заявки, публикация вёрстки, обслуживание сервера для Root. Права определяет личный ключ, правила своей роли агент получает от сервера после подключения.

Ключ выдают Root или Администратор: админка → «Пользователи» → меню пользователя (⋯) → «Ключ для ИИ-агента» → «Создать ключ». Ключ показывается один раз. Храните его только в настройках своего агента или в менеджере паролей.

## Claude Code

```
/plugin marketplace add rohasbond/luxlifting-plugin
/plugin install luxlifting@luxlifting
```

Claude Code спросит ключ и сохранит его в защищённом хранилище системы (Связка ключей на Mac, Диспетчер учётных данных в Windows), не в файлах.

Из терминала то же самое:

```
claude plugin marketplace add rohasbond/luxlifting-plugin
claude plugin install luxlifting@luxlifting
```

Проверка: `/mcp` — сервер `luxlifting` подключён, или попросите агента «вызови whoami». Сменить ключ: `/plugin` → «Installed» → LuxLifting → «Configure options».

Сценарии:

- `/luxlifting:product-edit` — правка товара, текстов, переводов, инструкции;
- `/luxlifting:site-publish` — публикация вёрстки и откат;
- `/luxlifting:leads` — заявки с сайта;
- `/luxlifting:server-care` — обслуживание сервера (Root).

## Codex

1. Ключ в переменную окружения `LUXLIFTING_KEY`:
   - Mac: строка `export LUXLIFTING_KEY=<ключ>` в `~/.zshrc`, затем новое окно терминала; приложение Codex перезапустить;
   - Windows: `setx LUXLIFTING_KEY "<ключ>"` в PowerShell, затем перезапустить терминал и Codex.
2. Подключить сервер:

   ```
   codex mcp add luxlifting --url https://luxlifting.eu/mcp --bearer-token-env-var LUXLIFTING_KEY
   ```

   То же в `~/.codex/config.toml`:

   ```
   [mcp_servers.luxlifting]
   url = "https://luxlifting.eu/mcp"
   bearer_token_env_var = "LUXLIFTING_KEY"
   ```
3. Сценарии: скопировать папки из `plugin/luxlifting/skills/` в `~/.agents/skills/`.
4. Проверка: `codex mcp list` — `luxlifting`, «Bearer token», enabled.

## Опасные действия

Публикация, удаление, откат и действия с сервером выполняются только после двух «да» пользователя в разговоре: сервер дважды возвращает вопрос и одноразовый код, агент передаёт код после ответа. Всё записывается в журнал админки.

## Проверка сайта

Папка `checks` — полная проверка сайта перед публикацией вёрстки и после неё. Сами проверки хранятся в админке с версиями, `npm run check` скачивает текущий набор по ключу из `LUXLIFTING_KEY` и отправляет итог обратно. Подробно — `checks/README.md`.
