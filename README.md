# LOFTLIVING

Автоматизація обробки замовлень та просування меблів під замовлення для підприємства LOFTLIVING (Луцьк).

Telegram-бот збирає параметри замовлення, система розраховує орієнтовну вартість, передає заявку менеджеру, відстежує статуси виробництва й доставки та збирає відгуки. Окремий модуль готує дописи для соцмереж: AI-агент пише підпис, менеджер схвалює, публікація виходить за розкладом. Дані зберігаються в PostgreSQL і синхронізуються з Google-сервісами, а Grafana показує власнику заявки, терміни виконання та те, які публікації приносять замовлення.

## Запуск

Система працює в Docker Compose: PostgreSQL, n8n, Grafana, Qdrant, Ollama, адмінпанель і Mini App API. Для запуску потрібні Docker, Telegram-бот і канал, домен із тунелем Cloudflare, Google-акаунт і ключі зовнішніх сервісів. Секрети зберігаються в env-файлах, яких немає в репозиторії. Вимоги та кроки розгортання описані в [docs/deployment.md](docs/deployment.md).

## Стек

Docker Compose, PostgreSQL 16, n8n, Grafana, Qdrant, Ollama (bge-m3), Google Gemini, React + TypeScript, FastAPI, Telegram Bot API і Mini App (Leaflet), monobank, Нова пошта, Cloudflare Tunnel і Access, Google Forms, Sheets, Drive, Gmail.

## Документація

- [Опис проєкту (PDF)](docs/project-description.pdf)
- [Процес замовлення: AS-IS, TO-BE, gap-аналіз](docs/process.md)
- [Архітектура й діаграми](docs/architecture.md)
- [Компоненти: бот, AI-агент, адмінпанель, Grafana](docs/components.md)
- [База даних, ER-діаграма, сервіси Google](docs/database.md)
- [Автоматизація n8n](docs/n8n.md)
- [Розгортання](docs/deployment.md)
- [Тестування й обмеження демо](docs/testing.md)

## Структура репозиторію

| Папка | Вміст |
| --- | --- |
| `admin/` | адмінпанель (UI на React, API на FastAPI) |
| `db/` | схема бази даних |
| `docs/` | документація та діаграми |
| `env/` | приклади env-файлів |
| `grafana/` | дашборд і provisioning |
| `n8n/` | воркфлоу та інструкція з імпорту |
