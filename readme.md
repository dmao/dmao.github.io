# 365rpm

My blog and resume, built with [Astro](https://astro.build).

```sh
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # type check, then build to dist/
npm run preview  # serve dist/
```

## Write a post

Add a markdown file to `src/content/blog/`. `my-post.md` is published at `/blog/my-post/`.

```md
---
title: My post
description: One sentence, shown in the list and in search results.
date: 2026-12-20
categories: [css]  # optional, from src/data/categories.ts
series: My series  # optional, links posts that share the same name
lang: fr        # optional, en by default
draft: true     # optional, keeps the post out of the published site
---
```

To add a category, add a line to `src/data/categories.ts`. Its page appears once a published post uses it.

## Update the resume

Edit `src/data/resume.ts`. Project images are in `src/assets/clients/`.

## Logo

`src/assets/logo/`: `365rpm.svg` for small sizes (the header), `365rpm-large.svg` with finer lines for large sizes.
The favicon is the circle alone. After changing `public/favicon.svg`, export `favicon.ico` (32 px) and `apple-touch-icon.png` (180 px) again.

## Deploy

A push to `master` builds and publishes the site (`.github/workflows/deploy.yml`).
In the repository settings, Pages > Source must be set to "GitHub Actions".
