const t = require('tap')
const ini = require('..')

t.test('backslashes survive encoding and decoding', t => {
  for (let count = 1; count <= 4; count++) {
    const slashes = '\\'.repeat(count)
    for (const value of [
      slashes,
      'trailing' + slashes,
      'a' + slashes + 'b',
      'a' + slashes + ';b',
      'a' + slashes + '#b',
    ]) {
      t.equal(ini.unsafe(ini.safe(value)), value)
      t.equal(ini.decode(ini.encode({ value })).value, value)
    }
  }
  t.end()
})

t.test('ordinary Windows paths keep single backslashes', t => {
  const path = 'C:\\Users\\name\\'
  t.equal(ini.safe(path), path)
  t.equal(ini.unsafe(path), path)
  t.end()
})

t.test('backslashes in section names, keys and array values', t => {
  const data = {
    '\\\\server\\share': {
      'key\\;name': ['\\\\server\\share\\file', 'a\\#b', 'a=\\\\b'],
    },
  }
  t.same(ini.decode(ini.encode(data)), data)
  t.end()
})
