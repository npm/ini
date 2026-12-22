const i = require('../')
const tap = require('tap')
const test = tap.test
const fs = require('fs')
const path = require('path')
const fixture = path.resolve(__dirname, './fixtures/foo.ini')
const data = fs.readFileSync(fixture, 'utf8')

tap.cleanSnapshot = s => s.replace(/\r\n/g, '\n')

test('decode from file', function (t) {
  const d = i.decode(data)
  t.matchSnapshot(d)
  t.end()
})

test('decode keeps child sections when their parent follows them', t => {
  const parent = '[app.db]\nport=5432'
  const prod = '[app.db.prod]\nhost=primary'
  const pool = '[app.db.prod.pool]\nsize=4'
  const dev = '[app.db.dev]\nhost=local'
  const expected = {
    app: {
      db: {
        port: '5432',
        prod: { host: 'primary', pool: { size: '4' } },
        dev: { host: 'local' },
      },
    },
  }
  for (const sections of [
    [parent, prod, pool, dev],
    [pool, prod, dev, parent],
    [dev, pool, parent, prod],
  ]) {
    t.same(i.parse(sections.join('\n')), expected)
  }
  t.end()
})

test('decode preserves section order and gives child sections precedence over scalar keys', t => {
  const result = i.parse('[app.db.prod]\nhost=primary\n[admin.x]\na=b\n[app.db]\nprod=old')
  t.same(Object.keys(result), ['app', 'admin'])
  t.same(result.app.db.prod, { host: 'primary' })
  t.end()
})

test('decode keeps repeated child sections and array values', t => {
  const input = '[a.b.c]\nx[]=1\n[a.b]\n[a.b.c]\nx[]=3'
  t.same(i.parse(input), { a: { b: { c: { x: ['1', '3'] } } } })
  t.end()
})

test('encode from data', function (t) {
  const d = i.decode(data)
  const e = i.encode(d)
  t.matchSnapshot(e)
  t.end()
})

test('never a blank first or last line', function (t) {
  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj)
  t.not(e.slice(0, 1), '\n', 'Never a blank first line')
  t.not(e.slice(-2), '\n\n', 'Never a blank final line')
  t.end()
})

test('encode with option', function (t) {
  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj, { section: 'prefix' })

  t.matchSnapshot(e)
  t.end()
})

test('encode with whitespace', function (t) {
  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj, { whitespace: true })

  t.matchSnapshot(e)
  t.end()
})

test('encode with newline', function (t) {
  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj, { newline: true })

  t.matchSnapshot(e)
  t.end()
})

test('encode with platform=win32', function (t) {
  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj, { platform: 'win32' })

  t.matchSnapshot(e.split('\r\n'))
  t.end()
})

test('encode with align', function (t) {
  const d = i.decode(data)
  const e = i.encode(d, { align: true })

  t.matchSnapshot(e)
  t.end()
})

test('encode with sort', function (t) {
  const d = i.decode(data)
  const e = i.encode(d, { sort: true })

  t.matchSnapshot(e)
  t.end()
})

test('encode with align and sort', function (t) {
  const d = i.decode(data)
  const e = i.encode(d, { align: true, sort: true })

  t.matchSnapshot(e)
  t.end()
})

test('encode within browser context', function (t) {
  Object.defineProperty(process, 'platform', { value: undefined })

  const obj = { log: { type: 'file', level: { label: 'debug', value: 10 } } }
  const e = i.encode(obj)

  t.matchSnapshot(e)
  t.end()
})
