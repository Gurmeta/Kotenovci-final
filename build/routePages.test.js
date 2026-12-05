import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROUTES, SITE_URL, pageUrl } from '../src/routes.js'
import { renderRoutePage } from './routePages.js'

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8')
const html = read('index.html')

describe('route pages', () => {
  it.each(ROUTES.map((r) => [r.path, r]))('%s gets its own address and title', (path, route) => {
    const page = renderRoutePage(html, route)
    const value = (pattern) => page.match(pattern)?.[1]
    const title = value(/<title>([^<]*)<\/title>/)

    expect(value(/rel="canonical"\s+href="([^"]*)"/)).toBe(pageUrl(route))
    expect(value(/property="og:url"\s+content="([^"]*)"/)).toBe(pageUrl(route))
    expect(value(/property="og:title"\s+content="([^"]*)"/)).toBe(title)
    expect(title).not.toContain('nav.')
  })

  it('gives every route a different title', () => {
    const titles = ROUTES.map((r) => renderRoutePage(html, r).match(/<title>([^<]*)/)[1])
    expect(new Set(titles).size).toBe(ROUTES.length)
  })

  it('fails when a tag it rewrites is missing', () => {
    expect(() => renderRoutePage('<html></html>', ROUTES[1])).toThrow(/no match/)
  })

  it('matches the address in index.html', () => {
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}" />`)
  })

  it('matches the sitemap', () => {
    const listed = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    expect(listed).toEqual(ROUTES.map(pageUrl))
  })
})
