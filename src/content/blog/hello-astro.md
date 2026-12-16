---
title: Moving this site to Astro
description: The resume is now one page of a small static blog, written in markdown.
date: 2026-12-16
categories: [astro]
---

This is an example post. Replace it, or delete `src/content/blog/hello-astro.md`.

The previous version of this site was a single page built with Gulp, Pug and Sass. It is now built with [Astro](https://astro.build): every post is a markdown file, and the output is plain HTML and CSS.

## Adding a post

Create a file in `src/content/blog/`. Its name becomes the address, so `my-post.md` is published at `/blog/my-post/`.

```md
---
title: My post
description: One sentence, shown in the list and in search results.
date: 2026-12-20
categories: [css]
lang: fr
draft: true
---

The text goes here.
```

- `lang` is `en` by default. Set it to `fr` for a post in French.
- `draft: true` keeps a post out of the published site. You still see it with `npm run dev`.

## What markdown gives you

> Quotes, lists, tables, images and footnotes all work.

Code blocks are highlighted at build time, without any JavaScript in the page:

```css
h1 {
  font-size: clamp(2rem, 1.25rem + 3.2vw, 3.5rem);
  text-wrap: balance;
}
```
