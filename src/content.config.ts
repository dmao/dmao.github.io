import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { categoryIds } from './data/categories'

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Posts with the same series name link to each other, in date order. */
    series: z.string().optional(),
    categories: z.array(z.enum(categoryIds)).default([]),
    lang: z.enum(['en', 'fr']).default('en'),
    draft: z.boolean().default(false),
  }),
})

export const collections = { blog }
