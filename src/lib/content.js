import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'
import { BASE } from './site.js'

const root = path.join(process.cwd(), 'src', 'content')

function rewriteRootUrls(html) {
  return html.replace(/\b(src|href)="\/(?!\/)/g, (_, attr) => `${attr}="${BASE}/`)
}

function readCollection(name) {
  const dir = path.join(root, name)
  if (!fs.existsSync(dir)) return []

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const source = fs.readFileSync(path.join(dir, file), 'utf8')
      const { data, content } = matter(source)
      const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date
      return {
        ...data,
        date,
        slug: file.replace(/\.md$/, ''),
        html: rewriteRootUrls(marked.parse(content)),
      }
    })
}

export function getArticles() {
  return readCollection('articles')
    .filter((article) => !article.draft)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
}

export function getWorks() {
  return readCollection('works').sort((a, b) => a.order - b.order)
}

export function formatDate(date) {
  const [year, month, day] = String(date).split('-')
  return `${year} / ${month} / ${day}`
}
