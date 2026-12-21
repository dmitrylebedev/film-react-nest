# FILM!

Афиша фильмов: React (Vite) + NestJS + PostgreSQL.

## Ссылки

- Задеплоенное приложение: _добавить после привязки домена, например `http://<имя>.nomoreparties.site`_
- Pull request: ветка `review-2` → `main`

## Локальный запуск (без Docker)

### Бэкенд

```bash
cd backend
cp .env.example .env
npm ci
npm run start:dev
```

В `.env` укажите PostgreSQL (`DATABASE_DRIVER=postgres`, `DATABASE_URL`, логин/пароль).  
SQL для схемы и данных: `backend/test/prac.init.sql`, `prac.films.sql`, `prac.shedules.sql`.

Логгер задаётся через `LOGGER_TYPE`: `dev` | `json` | `tskv`.

### Фронтенд

```bash
cd frontend
npm ci
npm run dev
```

## Docker Compose

```bash
cp .env.example .env
docker compose up -d --build
```

- Приложение: http://localhost
- pgAdmin: http://localhost:8080

Образы: `ghcr.io/dmitrylebedev/film-react-nest/{backend,frontend,nginx}`.

## Тесты

```bash
cd backend
npm test
```

## Деплой на сервер

1. Образы собираются GitHub Actions при пуше в `main` и публикуются в GHCR.
2. На ВМ: Docker, `docker-compose.yml`, `.env`.
3. `docker compose pull && docker compose up -d`
4. В pgAdmin выполнить SQL из `backend/test/`.
