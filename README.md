# Tick and Query website

The site is in `products/web`. The other folders hold the saved test results and logo files that the build reads.

```sh
cd products/web
npm ci
npm run build
npm run preview
```

## Deploying

Every pull request is built and checked. Every push to `main` is built, checked and deployed to Cloudflare by `.github/workflows/site.yml`.

It needs two repository secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Without the token it builds but does not deploy.

To deploy by hand from `products/web` after a build:

```sh
npx wrangler@4.177.0 deploy
```
