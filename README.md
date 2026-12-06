# Goldy Planer

Besplatna aplikacija na srpskom jeziku za dnevne planove, treninge, navike i novac. Uključuje biblioteku, šablone, editor za štampu i dvanaest kalkulatora.

## Lokalno pokretanje

Potrebni su Node.js 24 i npm.

```sh
npm ci
npm run dev
```

## Provera i objava

```sh
npx playwright install chromium
npm test
npm run build
```

Netlify koristi `netlify.toml` za build i objavljuje sadržaj iz direktorijuma `dist`. Rute aplikacije rade i kada se otvore direktnim linkom.

Podaci se čuvaju u lokalnoj memoriji pregledača. Moja biblioteka omogućava preuzimanje i uvoz JSON kopije planera.
