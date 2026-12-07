import rss from '@astrojs/rss'
import { getArticles } from '../lib/content.js'
import { SITE, withBase } from '../lib/site.js'

export function GET(context) {
  const articles = getArticles()

  return rss({
    title: `${SITE.name} · ${SITE.subtitle}`,
    description: SITE.description,
    site: new URL(withBase('/'), context.site).href,
    items: articles.map((article) => ({
      title: article.title,
      description: article.description,
      pubDate: new Date(article.date),
      link: new URL(withBase(`/articles/${article.slug}/`), context.site).href,
    })),
    customData: '<language>zh-cn</language>',
  })
}
