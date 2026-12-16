---
title: "Font loading: why I removed the preload"
description: Preloading a web font is standard advice. I measured it on this site, and it made the first text appear later.
date: 2026-12-16T18:00:00Z
categories: [performance, css]
draft: true
---

This site uses one typeface, in a 34 KB file. Loading it the usual way left the text in a fallback font for 400 ms on a slow connection. The standard fix is to preload the font. I tried it, measured it, and kept something else.

## The browser finds fonts late

A font file is not requested when the browser reads `@font-face`. It is requested when the browser knows that some text on the page needs it. With an external stylesheet, that means waiting for a chain:

1. Download the HTML.
2. Download the CSS.
3. Match the CSS to the text, and find that a font is needed.
4. Download the font.

Each step waits for the one before it. On a connection with 150 ms of latency, every extra link in the chain costs at least that much.

## Four ways to load the same font

I tested the home page of this site in Chrome, with an empty cache, at 1.6 Mbit/s and 150 ms of latency. Each number is the median of five loads, in milliseconds. A second run gave the same results to within 20 ms.

| Setup | First text | Font ready | Time in fallback font |
| --- | --- | --- | --- |
| External CSS | 384 | 781 | 397 |
| External CSS, font preloaded | 468 | 509 | 41 |
| CSS in the page | **204** | 608 | 404 |
| CSS in the page, font preloaded | 292 | 577 | 285 |

Two things stand out.

**Preloading works, at a price.** With external CSS, the font was ready 270 ms sooner. But the first text appeared 84 ms later, most likely because the font was competing with the CSS for the same connection, and the CSS blocks rendering.

**Putting the CSS in the page removes most of the problem.** The browser finds the font as soon as it has read the HTML. Preload then has little left to save: 31 ms on the font, for 88 ms lost on the first text.

I kept the third setup. People can start reading at 204 ms, and the font arrives later.

## Make the swap hard to notice

That choice leaves text in a fallback font for 400 ms. It is only acceptable if nothing moves when the real font arrives.

Two fonts at the same `font-size` rarely take the same space. You can correct the fallback with a second `@font-face` that points to a local font and adjusts its metrics:

```css
@font-face {
  font-family: "Atkinson fallback";
  src: local("Arial");
  size-adjust: 99.5961%;
  ascent-override: 98.7991%;
  descent-override: 31.7282%;
  line-gap-override: 0%;
}

body {
  font-family: "Atkinson Hyperlegible Next", "Atkinson fallback", sans-serif;
}
```

`size-adjust` scales the glyphs so that lines break in nearly the same places. The three overrides give each line the same height. With this in place, the layout shift that Lighthouse reported on the home page went from 0.006 to 0.002. It was already small, because the fallback was close to this typeface. With a narrow or a wide font, expect a bigger difference.

This only works where the local font exists. Most Android phones don't have Arial, so they use the last font in the list, without correction.

Don't work these numbers out by hand. Astro generates them, and so do Next.js and tools such as [Fontaine](https://github.com/unjs/fontaine).

## Choose what happens while the font loads

`font-display` decides what the reader sees in the meantime:

- `swap` shows the fallback almost at once, and swaps whenever the font arrives. It is what this site uses.
- `optional` gives the font a very short time to arrive. If it misses it, the fallback stays for that page view. Nothing ever moves, but a first visit may never show your font.
- `block` hides the text for up to about three seconds. Avoid it for anything people read.

## Load fewer files

The cheapest font is the one you don't send:

- **One variable file** covers every weight. This site uses regular and bold from the same 34 KB.
- **Only the characters you need.** A Latin subset is enough for English and French.
- **Only WOFF2.** Every current browser supports it.
- **Let rare styles load on demand.** The italic is declared, but the browser downloads it only on a page that has italic text.
- **Host the files yourself.** A font service on another domain adds a connection before the first byte.

## The setup in Astro

[Astro's font API](https://docs.astro.build/en/guides/fonts/) covers most of this. It copies the files, writes the `@font-face` rules into the page and generates the adjusted fallback:

```js
// astro.config.mjs
import { defineConfig, fontProviders } from 'astro/config'

export default defineConfig({
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/atkinson-next.woff2'],
            weight: '200 800',
            style: 'normal',
          },
        ],
      },
    },
  ],
})
```

Then, in the `<head>` of the layout:

```astro
<Font cssVariable="--font-sans" />
```

Add `preload` to that component if your own measurements say so.

## When to preload anyway

These results come from a small static site, with about 3 KB of compressed CSS. Yours may differ. Preload is worth testing when:

- your CSS is too large to put in the page, so the font stays at the end of the chain;
- the font matters more than the first text, as with a logo or a large title set in a distinctive typeface;
- the `@font-face` rule sits in a stylesheet that another stylesheet imports.

If you do preload, limit it to the one file that the top of the page needs, and keep the `crossorigin` attribute, even for a font on your own domain. Without it, the browser downloads the font twice.

Then measure on a slow connection: that is where the order of the requests matters.
