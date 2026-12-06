# AmStrongus landing page

Static site served at https://amstrongus.com from Firebase Hosting
(project and site `amstrongus-landing`). DNS is on Cloudflare; the domain is registered at seohost.

- `public/` – the site (index.html, styles.css, script.js, images).
- `firebase.json` – hosting config.
- `.github/workflows/firebase-hosting.yml` – every pull request gets a preview URL;
  every merge to `main` deploys to the live site.

## One-time setup of automatic deploys

The workflow needs the GitHub secret `FIREBASE_SERVICE_ACCOUNT_AMSTRONGUS_LANDING`.
Easiest way, from a clone of this repo on a machine with the Firebase CLI:

```sh
firebase login
firebase init hosting:github   # pick repo amstrongus/amstrongus-landing, keep existing files and workflow
```

## Manual deploy

```sh
firebase deploy --only hosting
```
