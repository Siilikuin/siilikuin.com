# siilikuin.com

The website of [Siilikuin](https://siilikuin.com/). Built with Astro to
plain static files, and served from GitHub Pages behind Cloudflare.

## Working on it

```bash
npm ci
npm run dev      # http://localhost:4321
npm run format   # tidy the code
npm run verify   # everything a pull request must pass; ends with a build in dist/
npm run mutate   # about a minute: does every change to the logic make a test fail?
npm run preview  # look at exactly what will be published
```

## Tests

`tests/` covers the logic in `src/lib/` and `scripts/`. Keep logic out of
`.astro` files, because the mutation tests can't reach it there.

Some tests try random input, different on every run. A failure prints its seed
and the smallest input that fails. To repeat it, or to look for longer:

```bash
FUZZ_SEED=1177904377 npm test
FUZZ_RUNS=20000 npm test
```

## Publishing

1. Open a pull request. `Check` runs `npm run verify` on it.
2. Merge it. **Every push to `master` publishes the site**
   (`.github/workflows/deploy.yml`), after the same checks.

To undo a release, revert its merge and publish that the same way.

## Where things are

| Path                           | What                                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `src/pages/`                   | The pages. A file that starts with `_` is a draft and is not published.                                         |
| `src/layouts/Base.astro`       | The clouds, header and footer around every page                                                                 |
| `src/styles/globals.css`       | Colours for light and dark mode                                                                                 |
| `src/lib/private-details.json` | Email, booking link and business ID: see below                                                                  |
| `src/assets/andrew.jpg`        | The portrait on About and Contact, made with AI from photos of Andrew. Replace or remove the file to change it. |
| `public/minisign.pub`          | Public key for [Taskusanakirja](https://taskusanakirja.com/) downloads                                          |
| `assets/siili.png`             | The original hedgehog; the site serves the small copies in `public/`                                            |
| `drafts/`                      | An unused city background, from when the site was React                                                         |

taskusanakirja.com tells people to compare its signing key with the copy here.
If that key ever changes, change `public/minisign.pub` and
`MINISIGN_PUBLIC_KEY` in `src/lib/site.ts` too.

## The clouds

`CloudBackground.astro` is plain HTML and `clouds.css` moves it, with `transform`
only, so no JavaScript runs while they drift. Where a cloud is depends on the time
of day, so they carry on from one page to the next. What they cost is the number
of pixels drawn per frame: before adding or enlarging one, try it on a phone.
Phones show the first six clouds at 60 % size. The clouds stand still for people
who ask their system for less motion, and the footer has a pause button.

## Hedgehog images

```bash
uv run --with pillow --with numpy python assets/make-sticker.py assets/siili.png /tmp/siili.png
convert /tmp/siili.png -resize 120x120 -quality 88 -define webp:method=6 public/siili-120.webp
convert /tmp/siili.png -resize 400x400 -quality 85 -define webp:method=6 public/siili-400.webp
convert -size 512x512 xc:'#F1E8E9' \( /tmp/siili.png -resize 470x470 \) -gravity center \
  -composite -quality 85 public/siili-512.jpg   # link previews
```

The first step cuts out the white background and leaves a white edge, so that the
dark spikes show up on a dark page.

## Email, booking link and business ID

`ContactDetails.astro` puts these in the page encrypted, and a visitor's browser
does about half a second of work to show them (`src/lib/puzzle.ts`). To use them
anywhere else, link to `/contact`. `npm run build` ends by checking that none of
the values in `private-details.json` can be read in `dist/`, also disguised (as
HTML entities or base64, say), and fails if one can.

This keeps them from bots that read the website, not from anyone who reads this
repository.

## Privacy

`src/pages/privacy.astro` describes what the analytics script really does
(PostHog, cookieless, EU). Change the page when the script changes.

## Old addresses

The blog and the case studies are gone (they are in git history). Their old
addresses forward to `/software`: see `redirects` in `astro.config.mjs`.
