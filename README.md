# WashU AI Club

The club's website: <https://washu-ai-club.github.io>

```sh
npm install
npm run dev
```

To change the text, edit `src/content.ts`. Every push to `main` updates the site.

`public/opening.avif` and `public/opening-tall.avif` are pictures of the opening view, for wide and
tall screens. They show while the 3D world loads. If you change how that view looks, take them again
with reduced motion turned on, `main` and `.timeline` hidden, and no `.opening` picture:

- **Wide:** screenshot a 2560 × 2048 window and shrink it to 1920 × 1536.
- **Tall:** in `tallOpeningShot`, temporarily set `focal` to 1400 and `shiftY` to 308. Screenshot a
  1680 × 2184 window and shrink it to 1260 × 1638.
