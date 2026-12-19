import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { categories } from '../data/categories'
import { getPosts } from '../data/posts'
import { site } from '../data/site'

export async function GET(context: APIContext) {
  const posts = await getPosts()
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      categories: data.categories.map((id) => categories[id]),
      link: `/blog/${id}/`,
    })),
  })
}
