export const SITE = {
  name: '拾光集',
  subtitle: 'Shiguang Notes',
  description:
    '拾光集，一个持续生长的个人数字花园。记录技术探索、设计思考、摄影随拍与生活灵感。',
  email: 'zhihenghu@nuaa.edu.cn',
  github: 'https://github.com/huzhihen',
  author: 'Hu Zhiheng',
}

export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

export function withBase(path = '/') {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`
}

// Astro's dev server does not map /homecraft/ to its index.html; the built
// site (and GitHub Pages) does.
export const homecraftHref = withBase(
  import.meta.env.DEV ? '/homecraft/index.html' : '/homecraft/'
)
