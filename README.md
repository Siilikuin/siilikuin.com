# siilikuin.com

The website of [Siilikuin](https://siilikuin.com/). Next.js, exported to static
files and served from GitHub Pages behind Cloudflare.

## Working on it

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm run build    # writes the finished site to out/
npx serve out    # look at exactly what will be published
```

## Publishing

**Every push to `master` on GitHub publishes the site**
(`.github/workflows/deploy.yml`). `nextjs.yml` does the same job but only runs
when started by hand.

## Where things are

| Path | What |
|---|---|
| `src/app/*/page.tsx` | The pages. A folder that starts with `_` is a draft and is not published. |
| `src/app/layout.tsx` | The clouds, header and footer around every page |
| `src/app/globals.css` | Colours for light and dark mode |
| `content/blog/*.mdx` | Blog posts. `draft: true` hides one. |
| `public/minisign.pub` | Public key for [Taskusanakirja](https://taskusanakirja.com/) downloads |
| `assets/siili.png` | The full-size hedgehog; the site serves the small copies in `public/` |

taskusanakirja.com tells people to compare its signing key with the copy here.
If that key ever changes, change `public/minisign.pub` and
`MINISIGN_PUBLIC_KEY` in `src/lib/site.ts` too.

## The clouds

`CloudBackground.tsx` is plain HTML and `clouds.css` moves it, with `transform`
only, so no JavaScript runs while they drift. What they cost is the number of
pixels drawn per frame: before adding or enlarging one, try it on a phone.
Phones show the first six clouds at 60 % size. The clouds stand still for people
who ask their system for less motion, and the footer has a pause button.

## Hedgehog images

```bash
convert assets/siili.png -resize 120x120 -quality 85 -define webp:method=6 public/siili-120.webp
convert assets/siili.png -resize 400x400 -quality 82 -define webp:method=6 public/siili-400.webp
convert assets/siili.png -resize 512x512 -colors 128 public/siili-512.png   # link previews
```

Comments on blog posts use Giscus: see [GISCUS_SETUP.md](GISCUS_SETUP.md).
