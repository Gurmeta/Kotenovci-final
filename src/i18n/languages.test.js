import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DEFAULT_LANGUAGE, STORAGE_KEY } from './config.js'
import { LANGUAGES } from './languages.js'

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')

describe('early language script in index.html', () => {
  it('lists the same languages and directions as languages.js', () => {
    const literal = html.match(/var DIRS = \{([^}]*)\}/)[1]
    const dirs = Object.fromEntries(
      [...literal.matchAll(/(\w+): '(\w+)'/g)].map(([, code, dir]) => [code, dir]),
    )
    expect(dirs).toEqual(Object.fromEntries(LANGUAGES.map((l) => [l.code, l.dir])))
  })

  it('uses the same storage key and default language', () => {
    expect(html).toContain(`localStorage.getItem('${STORAGE_KEY}')`)
    expect(html).toContain(`[0] || '${DEFAULT_LANGUAGE}'`)
  })
})
