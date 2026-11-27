# HashGuard Partner Portal

Companion web dashboard for authorised partner organisations, built from the
HashGuard Figma frames. Frontend prototype: all data is fictional and
aggregated, and sign-in is a demo (any email and password works).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Pages

| Route | Page |
|---|---|
| `/login` | Sign in |
| `/dashboard` | Overview: KPIs, trends, categories, platforms, regions |
| `/threats` | Threat Intelligence |
| `/reports` | Reports & Cases |
| `/geography` | Geographic Insights |
| `/programs` | Safety Programs |
| `/campaigns/new` | Create Awareness Campaign |
| `/resources` | Awareness Resource Library |
| `/organization` | Organization Profile |
| `/team` | Team Members |
| `/audit` | Activity & Audit Logs |
| `/notifications` | Notification Center |
| `/settings` | Organization Settings |
| `/help` | Help & Support |
| `/profile` | User Profile |

## Notes

- Stack: Vite, React, TypeScript, React Router, plain CSS with design tokens
  in `src/index.css`.
- Icons are the Figma SVG exports in `src/assets/icons`, drawn as CSS masks so
  one file can be shown in any colour.
- Charts are data-driven SVG (`src/components/charts.tsx`). Series colours
  were checked with a palette validator and differ slightly from Figma where
  the original colours were too similar to tell apart.
- Font sizes are about 1.4× the Figma values, which use 7–10 px text.
- In development, adding `?demo` to a URL signs in automatically (used for
  screenshots). Production builds ignore it.
