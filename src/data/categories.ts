/**
 * Every category a post can use: the key goes in the post's `categories`
 * and in the address, the value is the name shown on the site.
 */
export const categories = {
  css: 'CSS',
  'web-components': 'Web components',
  performance: 'Performance',
  astro: 'Astro',
} as const

export type Category = keyof typeof categories

export const categoryIds = Object.keys(categories) as [Category, ...Category[]]
