# BD Private Villa Club

Premium bilingual membership website demo for BD Private Villa Club.

## Run locally

```sh
npm ci
npm run dev
```

## Build

```sh
npm run build
npm run preview
```

The member area is a front-end demo stored in the browser. It has no real login, booking availability, payments, or backend. Membership prices and legal terms are intentionally omitted until the owner provides approved details.

## Publish

Push to `main` to build and deploy the static site to GitHub Pages. The GitHub Actions workflow builds the Vite app and publishes `dist/`.
