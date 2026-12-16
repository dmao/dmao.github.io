import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'

const fonts = './src/assets/fonts/atkinson-hyperlegible'

export default defineConfig({
  site: 'https://dmao.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  // About 3 KB compressed: cheaper in the page than as a request that blocks rendering.
  build: { inlineStylesheets: 'always' },
  // Astro also generates fallback fonts with matching metrics, so text doesn't move on swap.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-sans',
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
      options: {
        variants: [
          { src: [`${fonts}-next-latin-wght-normal.woff2`], weight: '200 800', style: 'normal' },
          { src: [`${fonts}-next-latin-wght-italic.woff2`], weight: '200 800', style: 'italic' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
      options: {
        variants: [{ src: [`${fonts}-mono-latin-wght-normal.woff2`], weight: '200 800', style: 'normal' }],
      },
    },
  ],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light-dark()',
    },
  },
})
