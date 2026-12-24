# Tick and Query website

The site is in `products/web`. The other folders hold the saved test results and logo files that the build reads.

```sh
cd products/web
npm ci
npm run build
npm run preview
```

Deploy from `products/web` after a build:

```sh
npx wrangler@4.177.0 pages deploy dist --project-name tick-and-query --branch main
```
