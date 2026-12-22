# Planner

A shared meal calendar. Plan the week, see the calories, and get the shopping list by email.

## Features

- Monthly calendar with any number of meals per day
- Saved meals with ingredients and portions
- Free-text meals: type "2 eggs, a slice of toast" and the calories are looked up
- One calendar shared by the whole family, joined by invitation
- Password reset by email
- A weekly email with everything to buy for the next seven days

## Run it locally

Needs Node 22+, pnpm and Docker.

```bash
pnpm install
```

```bash
docker compose up -d
```

```bash
cp apps/api/.env.example apps/api/.env
```

Set `AUTH_SECRET` in `apps/api/.env`, then:

```bash
pnpm db:migrate
```

```bash
pnpm dev
```

Open http://localhost:3000.

## Services

All optional for development, and set in `apps/api/.env`:

| Setting | What it does | Without it |
| --- | --- | --- |
| `GEMINI_API_KEY` | Understands typed food and estimates weights | A simple parser reads "200 g rice" style text |
| `USDA_API_KEY` | Looks up calories | Gemini's estimate is used, or you type them in |
| `SMTP_URL` | Sends email | Emails are written to the API log, and password reset is off in production |

## Going live

- Run the API as an always-on process, because it sends the weekly email itself.
- Set `NODE_ENV=production`, `APP_URL` to the public address, and `SIGNUP_ALLOWED_EMAILS` to who may register.
- Set `API_URL` for the web app before building it.
- Run `db:migrate` on every release, before starting the API.
