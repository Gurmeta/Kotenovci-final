import bg from '../src/i18n/locales/bg.json'
import { ROUTES, pageTitle, pageUrl } from '../src/routes.js'

const translate = (key) => key.split('.').reduce((node, part) => node[part], bg)

function replaceValue(html, pattern, value) {
  if (!pattern.test(html)) {
    throw new Error(`index.html has no match for ${pattern}`)
  }
  return html.replace(pattern, (match, before, after) => before + value + after)
}

export function renderRoutePage(html, route) {
  const title = pageTitle(route, translate, bg.common.villageName)
  const url = pageUrl(route)
  return [
    [/(<title>)[^<]*(<\/title>)/, title],
    [/(<meta\s+property="og:title"\s+content=")[^"]*(")/, title],
    [/(<link\s+rel="canonical"\s+href=")[^"]*(")/, url],
    [/(<meta\s+property="og:url"\s+content=")[^"]*(")/, url],
  ].reduce((page, [pattern, value]) => replaceValue(page, pattern, value), html)
}

// GitHub Pages serves /name from name.html with status 200. Without these files
// a direct link goes through 404.html and search engines see a missing page.
export default function routePages() {
  return {
    name: 'route-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(options, bundle) {
      const index = bundle['index.html']
      if (!index) this.error('index.html is missing from the bundle')
      for (const route of ROUTES.filter((r) => r.path !== '/')) {
        this.emitFile({
          type: 'asset',
          fileName: `${route.path.slice(1)}.html`,
          source: renderRoutePage(String(index.source), route),
        })
      }
    },
  }
}
