# UI transition values

Researched 2026-12-23 from first-party sources. Unless a row says otherwise, values are copied from source. **Derived** means calculated from source values. **Inferred** means a suggestion that no source states.

## Sources and licences

Jakub Antalik's site is <https://transitions.dev>, linked from <https://jakubantalik.com>. The code is plain CSS with small JS helpers; he does not publish Motion versions, and none of these transitions use spring physics. The "springs" are overshooting cubic-beziers.

| Source | Pinned at | Licence |
| --- | --- | --- |
| [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) (site and current skill) | `b5a62e1`, 2026-12-23 | [Custom](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/LICENSE): free to use, modify and ship in any personal or commercial project. You may not republish the library as a competing product. `cli/`, `build/` etc. are MIT. Site design and branding are all rights reserved. |
| [Jakubantalik/transitions-dev](https://github.com/Jakubantalik/transitions-dev) (older skill, 12 transitions) | `038b0bd`, 2026-05-20 | [MIT](https://github.com/Jakubantalik/transitions-dev/blob/038b0bdc75375c2beed51d1e824c98cdc7b86f8c/LICENSE) |
| [Motion docs](https://motion.dev/docs/react) and the `motion` npm package | 15.0.3 | MIT |

The two Antalik repos disagree on some values. This file uses the **current** repo, whose values match the CSS served by transitions.dev on the research date. The older MIT values are listed under each table where they differ.

Paths below are relative to `https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/`.

`smooth-out` below means `cubic-bezier(0.22, 1, 0.36, 1)`, in Motion `[0.22, 1, 0.36, 1]`.

## The six transitions

### 1. Text reveal

Source: [`skills/transitions-dev/18-texts-reveal.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/18-texts-reveal.md)

| Property | Value |
| --- | --- |
| Opacity | 0 to 1 |
| translateY | 12px to 0 |
| Blur | 3px to 0 |
| Duration, easing | 500ms, smooth-out (all three properties) |
| Stagger | 40ms per line: `40ms * (N - 1)` |
| Exit | Opacity to 0 in 200ms `ease`, all lines together, no movement, blur or stagger |

The source toggles a class. It does not define a scroll trigger or viewport threshold.

### 2. Text state swap

Source: [`skills/transitions-dev/04-text-states-swap.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/04-text-states-swap.md)

| Property | Value |
| --- | --- |
| Old text out | y 0 to -4px, blur 0 to 2px, opacity 1 to 0 |
| New text in | y 4px to 0, blur 2px to 0, opacity 0 to 1 |
| Duration, easing | 150ms each, `ease-in-out` |
| Order | Sequential: exit, swap the text, then enter. 300ms total (derived) |

Older MIT repo: 200ms, 8px, `ease-out`; blur is the same.

Variant, "text swap soft" ([`34-text-swap-soft.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/34-text-swap-soft.md)): both texts cross-blur at once with no movement, 200ms `ease-in-out`, blur 2px, while the width eases over 240ms smooth-out.

### 3. Icon swap

Source: [`skills/transitions-dev/09-icon-swap.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/09-icon-swap.md)

| Property | Value |
| --- | --- |
| Hidden state | opacity 0, scale 0.25, blur 2px |
| Shown state | opacity 1, scale 1, blur 0 |
| Duration, easing | 250ms, `ease-in-out` |
| Order | Simultaneous; both icons stay mounted in one grid cell |

The source says not to set `will-change`: it freezes the raster at the 0.25 scale, so large icons look pixelated. Older MIT repo: 200ms, with `will-change`.

### 4. Success check

Source: [`skills/transitions-dev/10-success-check.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/10-success-check.md)

| Property | From, to | Duration | Delay | Easing |
| --- | --- | --- | --- | --- |
| Opacity | 0 to 1 | 500ms | 0 | smooth-out |
| Rotate | 80deg to 0 | 500ms | 0 | smooth-out |
| Blur | 10px to 0 | 500ms | 0 | smooth-out |
| translateY | 40px to 0 | 500ms | 0 | `cubic-bezier(0.34, 1.35, 0.64, 1)` |
| Check stroke | undrawn to drawn | 500ms | 80ms | smooth-out |

- The y easing overshoots by about 4%, or 1.6px (derived).
- The snippet has no exit. The site demo's own exit is opacity to 0 plus blur 0 to 4px, 500ms smooth-out (`index.html`, `--p10-out-dur`, `--p10-blur-out-from`).
- Older MIT repo: opacity, rotate and stroke 550ms, y 450ms, blur 500ms.

### 5. Avatar group hover

Source: [`skills/transitions-dev/11-avatar-group-hover.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/11-avatar-group-hover.md) (identical in the MIT repo)

| Property | Value |
| --- | --- |
| Lift | `y = -4px * 0.45^distance`: -4, -1.8, -0.81, -0.365px (series derived) |
| Scale | 1.05 on the hovered item only |
| Hover in | 320ms, smooth-out |
| Return, on leaving the whole group | 320ms, `cubic-bezier(0.34, 3.85, 0.64, 1)` |

- The return curve is strong. It peaks at about 2.02 progress, so the hovered item drops about 4px below rest and shrinks to about 0.95 before settling (derived).
- Moving between items uses the hover-in easing. Only the group's `mouseleave` bounces.

### 6. Learn-more arrow hover

Source: [`skills/transitions-dev/24-learn-more-hover.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/24-learn-more-hover.md)

| Property | Value |
| --- | --- |
| Chevron | translateX 0 to 2px |
| Top arm, path `M6 4L10 8` | rotate 0 to 8deg |
| Bottom arm, path `M10 8L6 12` | rotate 0 to -8deg |
| Pivot | The apex: `transform-box: view-box; transform-origin: 10px 8px` |
| Duration, easing | 350ms in and 350ms out, smooth-out |
| Stroke (`index.html` demo) | 1.5 width, round caps and joins |

- **There is no arrow shaft in the source.** The two arms open from 90 to 106 degrees (derived). A shaft that draws in would be our own addition, with no source values.
- The recipe's prose says the exit is slightly faster, but both durations are 350ms.

### Notes for all six

- **Phones:** the site raises these blurs in its mobile layout, because phone browsers render blur more weakly: text reveal 5px, text swap 4px, icon swap 4px (`index.html`, `.cards` override near line 7671). The copyable snippets do not include this.
- **Reduced motion:** every source snippet turns the transition off completely under `prefers-reduced-motion: reduce` and shows the end state.

## 3D tilt with glare

Source: [`skills/transitions-dev/19-card-tilt.md`](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/skills/transitions-dev/19-card-tilt.md) (free)

| Property | Value |
| --- | --- |
| Perspective | 1000px |
| Angle | `rotateY = (px - 0.5) * 14`, `rotateX = (0.5 - py) * 14`, with px and py from 0 to 1 |
| Follow | 400ms smooth-out |
| Return | 1000ms smooth-out |
| Glare | opacity 0 to 0.32, 300ms smooth-out, `mix-blend-mode: screen` |
| Glare gradients at the cursor | 95px circle: white 0.48, 0.06 at 52%, 0 at 84%. 200px: 0.22, 0.04 at 58%, 0 at 78%. 360px: 0.10, 0 at 88% |

- The real peak is 7 degrees each way (derived). The source comment calls `MAX = 14` the peak, but the formula halves it. The site demo sets its max to 40.
- Track the pointer on a flat outer wrapper, not on the tilting card, or the hover flickers at the edges.
- The source sets `touch-action: none` on the wrapper, which stops touch scrolling that starts on the card.

## Confetti burst

**Values not available.** It is a paid Pro transition; the [public page](https://transitions.dev/transitions/confetti-burst/) only says "Physics confetti that lands on the button". The [terms](https://transitions.dev/terms.html) forbid scraping Pro content, so the demo code on the site was not read for values.

## The rest, one line each

Files are in `skills/transitions-dev/`.

| Transition | Values |
| --- | --- |
| Number pop-in (`02`) | Enter 600ms, exit 155ms, enter delay 50ms, digit stagger 40ms, distance 0.52em, start scale 0.7, peak 1.03 |
| Error shake (`12`) | 6px then 4px overshoot, segments 80ms and 60ms, smooth-out; error held 3000ms, fades in 280ms |
| Input clear with dissolve (`13`) | 1000ms overall; text out and placeholder in 400ms each, 12px, blur 2px, smooth-out |
| Skeleton reveal (`14`) | One 1000ms pulse to 0.5 opacity, then 400ms `ease-in-out` cross-fade with 2px blur |
| Shimmer text (`15`) | 2000ms linear loop, band 400%, `#7c7c7c` to `#0d0d0d` |
| Dropdown morph (`20-plus-menu-morph`) | Open 350ms `cubic-bezier(0.34, 1.25, 0.64, 1)`, close 250ms smooth-out, radius 40 to 20px, content fade 200ms |
| Toast (`22`) | Open 350ms, close 250ms, y 16px, scale 0.97, blur 2px, smooth-out |
| Like button (`23`) | Fill 150ms, pop 350ms `cubic-bezier(0.34, 1.96, 0.64, 1)`, particles 600ms over 20px, `#f40051` |
| Checkbox check (`25`) | Box 150ms, stroke 350ms, uncheck 150ms, smooth-out |
| Gooey plus, card stack hover, organic shimmer | Pro only, values not available ([list](https://github.com/Jakubantalik/transitions.dev/blob/b5a62e101c4dab56a63be5fd7839378131ebbeb7/scripts/transitions-data.json)) |

## Motion for React

| Topic | Finding | Source |
| --- | --- | --- |
| Package | `npm install motion`, `import { motion } from "motion/react"`. Needs React 18.2+. Latest is 15.0.3. No setup for Vite; Next.js App Router needs `"use client"` or `motion/react-client` | [Installation](https://motion.dev/docs/react-installation), npm |
| Units | Durations and delays are in **seconds**. `ease` takes a four-number array | [Transitions](https://motion.dev/docs/react-transitions) |
| Default animation | x, y and rotate default to a spring (stiffness 500, damping 25). Set `duration` and `ease` to get a tween | `motion-dom` 15.0.3, `animation/utils/default-transitions.mjs` |
| Spring options | Physics: `stiffness`, `damping`, `mass`, `velocity`. Time-based: `duration` + `bounce`, or `visualDuration` + `bounce`. Setting any of stiffness, damping or mass overrides duration and bounce | [Transitions](https://motion.dev/docs/react-transitions#spring) |
| Spring defaults | Code: stiffness 100, damping 10, mass 1, bounce 0.3. The docs say stiffness 1 and bounce 0.25, so set them explicitly | `motion-dom` 15.0.3, `animation/generators/spring.mjs` |
| Stagger | `delayChildren: stagger(0.04)` on the parent variant | [Transitions](https://motion.dev/docs/react-transitions#delaychildren) |
| `MotionConfig reducedMotion` | `"user"`, `"always"` or `"never"` (**the default**). `"user"` disables transform and layout animation but keeps opacity, colour and other values, which includes blur and `pathLength` | [MotionConfig](https://motion.dev/docs/react-motion-config), `render/utils/keys-position.mjs` |
| `useReducedMotion()` | Returns a boolean. The docs say it updates live, but the 15.0.3 code reads it once on mount | [Docs](https://motion.dev/docs/react-use-reduced-motion), `framer-motion` 15.0.3, `use-reduced-motion.mjs` |
| `whileInView` | `viewport={{ once, root, margin, amount }}`; `amount` defaults to `"some"`, `margin` to `"0px"`, and it replays unless `once: true` | [Motion component](https://motion.dev/docs/react-motion-component#viewport-1) |
| `useScroll` | Returns `scrollX/Y`, `scrollX/YProgress` and `scrollX/YLength`. Options `target`, `container`, `offset` (default `["start start", "end end"]`) | [useScroll](https://motion.dev/docs/react-use-scroll) |
| `useTransform` | `useTransform(value, [in], [out], { clamp })`, or a function. Progress mapped to opacity, transform, clipPath or filter can be GPU accelerated | [useTransform](https://motion.dev/docs/react-use-transform), [useScroll](https://motion.dev/docs/react-use-scroll) |
| `useSpring` | `useSpring(value, { stiffness, damping, ... })`. The docs' scroll-smoothing example uses stiffness 100, damping 30, restDelta 0.001 | [useSpring](https://motion.dev/docs/react-use-spring), [Scroll](https://motion.dev/docs/react-scroll-animations) |
| Bundle size | `motion` is about 33kb. `m` with `LazyMotion` is about 5kb at first render, plus 24kb for `domAnimation` or 38kb for `domMax`. `domAnimation` covers animation, variants, exit, hover, tap and focus | [Reduce bundle size](https://motion.dev/docs/react-reduce-bundle-size) |

### Mapping to Motion

These are inferred and **have not been run**.

- Use tweens with the source curves rather than converting them to springs. Any spring numbers would be guesses.
- **Text reveal:** parent variant with `delayChildren: stagger(0.04)`; children animate `{ opacity, y, filter }`; trigger with `whileInView` and `viewport={{ once: true }}`.
- **Text swap:** `<AnimatePresence mode="wait" initial={false}>` with the text as `key`. `wait` gives the source's exit-then-enter order.
- **Icon swap:** keep both icons mounted in one grid cell and animate each from state.
- **Success check:** separate transitions per property (`y` gets the overshoot curve), and `pathLength` 0 to 1 for the stroke, so no path measuring.
- **Avatar group:** hold the active index in the parent, compute `y` per item, and switch `ease` when the index becomes null.
- **Learn more:** `whileHover="hover"` on the link with variants on the children. Motion defaults SVG elements to rotating about their own centre, so set `style={{ transformBox: "view-box", transformOrigin: "10px 8px" }}` on both arms ([SVG docs](https://motion.dev/docs/react-svg-animation)).
- **Reduced motion:** `<MotionConfig reducedMotion="user">` is gentler than the source, because fades and blurs still play.
