# Publish ProTools Studio with Cloudflare Pages

The Astro build is static. A free pages.dev address requires no custom domain, server or database. Free plan limits and pricing can change. Check the [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) before launch.

## Connect GitHub once

1. Put the reviewed site source on the production branch of a GitHub repository. This redesign was developed on `feature/protools-v2-migration`. Confirm that the production branch contains the new files before selecting it. Keep backups, personal data and local environment files out of Git.
2. In Cloudflare Workers & Pages create a Pages project with [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/). Give the Cloudflare GitHub app access to the selected repository.
3. Apply the settings below, then select Save and Deploy.

| Setting | Value |
| --- | --- |
| Production branch | `main` after merging the reviewed changes |
| Framework | Astro |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | `24` from .nvmrc |
| Automatic production deployments | Enabled |

Publish only the generated `dist` directory. Cloudflare copies the redirect rules, headers and 404 page from the build. No GitHub Actions workflow or Cloudflare API token is needed for this integration.

The build derives its canonical site address from `CF_PAGES_URL`. For a custom domain set `PUBLIC_SITE_URL` to the full production origin and rebuild. Set `PUBLIC_CONTACT_EMAIL` only to an address intended for public display. Never put secrets in PUBLIC_ variables.

## Validate

Check the English and Khmer homepages, tool search, guides, CV editor, sitemap-index.xml and 404 response on the published address. Check that canonical links use the production domain. Verify the next push to the production branch creates a successful deployment. Other branches can have separate preview URLs. To roll back, choose a prior successful production deployment in Pages and select Rollback.

Advertising remains disabled. Review applicable platform and ad network terms separately before enabling monetization.
