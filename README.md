# RememberIt

**Your life, in patterns.**

RememberIt is a personal database of the things that happened in your life. You
record an event, and the app calculates something true and interesting from it.

It is not a diary, a habit tracker or a productivity tool.

## What works today

This is the design foundation. There are no accounts and nothing can be saved yet.

- **Home** shows the design with an invented sample life, clearly labelled. Its
  statistics are calculated by the app, not typed in.
- **Insights** can explore any single date since 1900, entirely in your browser.
- **Profile** has light, dark and match-my-device themes.
- **Calendar** and **Add event** say what they will do and when.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. In a terminal, from this folder:

```bash
npm install     # download the building blocks (first time only)
npm run dev     # start the app
```

Then open <http://localhost:3000>.

## Check that it works

| Command | What it checks |
| --- | --- |
| `npm run lint` | Common coding mistakes |
| `npm run typecheck` | That every value is the kind of value the code expects |
| `npm test` | Date and statistics calculations, and the database's privacy rules |
| `npm run build` | That the finished app can be built |
| `npm run test:e2e` | The built app, in a real browser at laptop and phone sizes |

GitHub runs all five on every proposed change. Run `npm run build` before
`npm run test:e2e`. The first time, also run `npx playwright install chromium`.

## Where things live

| Folder | Contents |
| --- | --- |
| `src/app` | One folder per page. The folder name is the web address. |
| `src/components` | The visible pieces that pages are made of |
| `src/lib/dates` | Calendar arithmetic, including leap years |
| `src/lib/events` | What an event is, and the invented sample life |
| `src/lib/discoveries` | The statistics engine |
| `src/lib/spiral` | The geometry of the life spiral |
| `supabase/migrations` | The database design, as numbered steps that run in order |
| `supabase/tests` | Proof that one account cannot reach another's data |
| `e2e` | Browser tests |

## Database

The files in `supabase/migrations` describe the database but are not applied to a
Supabase project yet. The tests run them in a temporary Postgres database that
lives in memory, so `npm test` needs no account or password.

## Rules this project keeps

- Statistics are calculated, never invented, and each one shows the events behind it.
- Event dates are calendar dates with no clock time, so they cannot shift between time zones.
- This repository is public. Passwords, secret keys and real life events never go in it.
