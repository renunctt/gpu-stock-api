# GPU Stock API

GPU Stock API - видеокарталар қорын есепке алуға арналған REST API. Жоба JWT аутентификациясын, `admin` және `customer` рөлдерін, PostgreSQL деректер қорын және видеокарталарға арналған CRUD операцияларын қамтиды.

## Технологиялар

- Node.js 24
- TypeScript 6
- Express 5
- PostgreSQL 18
- Drizzle ORM және Drizzle Kit
- JWT және bcrypt
- Zod
- Pino
- ESLint, Prettier және Vitest
- Docker және Docker Compose

## Мүмкіндіктер

- пайдаланушыны тіркеу және жүйеге кіру;
- парольді bcrypt арқылы хэштеу;
- JWT токенін тексеру;
- рөл бойынша авторизация;
- видеокарталарды көру;
- admin үшін видеокарталарды қосу, өзгерту және жою;
- браузерден сұраныстарды тексеруге арналған қарапайым бет;
- Swagger UI арқылы интерактивті API құжаттамасы;
- JSON форматындағы логтар;
- команда арқылы орындалатын SQL миграциялары.

Қауіпсіздік үшін ашық тіркелу әрқашан `customer` рөлін жасайды. Сұраныста `admin` рөлі берілсе, сервер `400 Bad Request` қайтарады. Әкімші жеке CLI командасы арқылы құрылады.

## Docker арқылы іске қосу

### 1. Конфигурацияны дайындау

```bash
cp example.env .env
```

`.env` файлында кемінде `JWT_SECRET`, `POSTGRES_PASSWORD`, `ADMIN_EMAIL` және `ADMIN_PASSWORD` мәндерін ауыстыру ұсынылады.

### 2. Production режимі

```bash
docker compose up --build -d
```

Контейнер іске қосылғанда дайын миграциялар автоматты түрде орындалады.

Әкімші аккаунтын құру немесе жаңарту:

```bash
docker compose run --rm api node dist/scripts/create-admin.js
```

Логтарды көру:

```bash
docker compose logs -f api
```

Жобаны тоқтату:

```bash
docker compose down
```

Деректерді де жою қажет болса:

```bash
docker compose down -v
```

### 3. Docker development режимі

Development контейнерінде TypeScript файлдары өзгергенде сервер автоматты түрде қайта іске қосылады:

```bash
docker compose -f compose.dev.yml up --build
```

## Docker қолданбай іске қосу

Node.js 24 және PostgreSQL қажет.

```bash
cp example.env .env
npm install
npm run db:migrate
npm run admin:create
npm run dev
```

Development сервері әдепкі бойынша `http://localhost:3000` адресінде ашылады.

Swagger UI құжаттамасы `http://localhost:3000/api/docs` адресінде қолжетімді. OpenAPI JSON схемасы `http://localhost:3000/api/docs.json` адресінде беріледі.

## Production құрастыру

```bash
npm ci
npm run build
npm run db:migrate
npm start
```

Құрастырылған JavaScript файлдары `dist` бумасына жазылады. Dockerfile көп кезеңді құрастыруды қолданады. Соңғы image ішінде бастапқы код пен development тәуелділіктері болмайды.

## Миграциялар

`src/db/schema.ts` өзгергеннен кейін жаңа SQL миграциясын жасау:

```bash
npm run db:generate -- --name change_name
```

Дайын миграцияларды орындау:

```bash
npm run db:migrate
```

Миграция файлдары `drizzle` бумасында сақталады және GitHub репозиторийіне қосылуы тиіс.

## API маршруттары

| Әдіс   | Маршрут         | Қолжетімділік | Сипаттама            |
| ------ | --------------- | ------------- | -------------------- |
| POST   | `/api/register` | Барлығы       | Customer тіркеу      |
| POST   | `/api/login`    | Барлығы       | JWT алу              |
| GET    | `/api/gpus`     | Барлығы       | Видеокарталар тізімі |
| GET    | `/api/gpus/:id` | Барлығы       | Бір видеокартаны алу |
| GET    | `/api/profile`  | JWT           | Профильді алу        |
| POST   | `/api/gpus`     | Тек admin     | Видеокарта қосу      |
| PUT    | `/api/gpus/:id` | Тек admin     | Видеокартаны өзгерту |
| DELETE | `/api/gpus/:id` | Тек admin     | Видеокартаны жою     |
| GET    | `/api/health`   | Барлығы       | Сервер күйін тексеру |

## Swagger UI

Серверді іске қосып, браузерде келесі адресті ашыңыз:

```text
http://localhost:3000/api/docs
```

Алдымен `/api/login` сұранысы арқылы JWT алыңыз. Одан кейін Swagger UI бетіндегі `Authorize` батырмасын басып, токенді енгізіңіз. `Bearer` сөзін қолмен жазудың қажеті жоқ.

OpenAPI 3.1 схемасын JSON форматында алу:

```text
http://localhost:3000/api/docs.json
```

Қорғалған маршруттарда тақырып жіберіледі:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Сұраныс мысалдары

### Тіркелу

```bash
curl -X POST http://localhost:3000/api/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Aruzhan","email":"aruzhan@example.com","password":"Password123!","role":"customer"}'
```

### Жүйеге кіру

```bash
curl -X POST http://localhost:3000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"aruzhan@example.com","password":"Password123!"}'
```

### Видеокарта қосу

Алдымен `.env` файлындағы әкімші деректерімен кіріп, алынған JWT мәнін қолданыңыз.

```bash
curl -X POST http://localhost:3000/api/gpus \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \
  -d '{"brand":"NVIDIA","model":"GeForce RTX 5070","memoryGb":12,"price":329990,"stock":5,"description":"GDDR7 graphics card"}'
```

### Видеокарталар тізімі

```bash
curl http://localhost:3000/api/gpus
```

## Браузер және Postman

Браузерде `http://localhost:3000` адресін ашуға болады. Бетте тіркелу, кіру, профильді және видеокарталар тізімін алу формалары бар.

Postman үшін сұраныс body түрін `raw` және `JSON` етіп таңдаңыз. Қорғалған маршруттарда `Authorization` бөлімінен `Bearer Token` түрін қолданыңыз.

## Сапаны тексеру

Барлық тексерулерді бір командамен орындау:

```bash
npm run check
```

Жеке командалар:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
```

## Жоба құрылымы

```text
src/
  config/       орта айнымалылары және логгер
  db/           Drizzle схемасы және қосылу
  lib/          JWT және қолданба қателері
  middleware/   аутентификация, авторизация және қателер
  modules/      auth, profile және gpus модульдері
  public/       браузердегі API тексеру беті
  scripts/      миграция және admin құру командалары
drizzle/        SQL миграциялары
tests/          автоматты тесттер
```
