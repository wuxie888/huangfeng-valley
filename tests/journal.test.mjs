import { test } from 'node:test'
import assert from 'node:assert/strict'
import { journal, journalKey, readJournal, errands, sights, entryAt } from '../src/journey.js'
import { places } from '../src/travel.js'

test('A broken, disabled, or obsolete journal cannot block entry', () => {
  assert.deepEqual(readJournal(), new Set())
  assert.deepEqual(
    readJournal({
      getItem() {
        throw Error('denied')
      },
    }),
    new Set(),
  )
  for (const text of ['not json', '{}', 'false', 'null', '["clock","tea","old-version"]'])
    assert.deepEqual(readJournal({ getItem: () => text }), new Set())
  assert.deepEqual([...readJournal({ getItem: () => '["book","tea","book","fire",{}]' })], ['book', 'fire'])
})

test('The five stamps can be found in any order and persist only once', (t) => {
  let saved = null,
    writes = 0
  globalThis.window = {
    localStorage: {
      setItem(key, value) {
        assert.equal(key, journalKey)
        writes++
        saved = value
      },
      getItem(key) {
        assert.equal(key, journalKey)
        return saved
      },
    },
  }
  t.after(() => {
    delete globalThis.window
  })
  const a = journal()
  assert.equal(a.record('fire'), true)
  assert.equal(a.record('fire'), false)
  assert.equal(a.record('lotus'), false)
  assert.equal(a.record('wave'), false)
  assert.equal(a.next().id, 'duty')
  const b = journal()
  assert.ok(b.stamps.has('fire'))
  for (const id of ['duty', 'water', 'transport']) assert.ok(b.record(id))
  assert.equal(b.next().id, 'book')
  b.record('book')
  assert.equal(writes, 5)
  assert.equal(journal().next(), undefined)
})

test('Disabling storage still leaves a usable journal for this visit', (t) => {
  globalThis.window = {
    get localStorage() {
      throw Error('denied')
    },
  }
  t.after(() => {
    delete globalThis.window
  })
  const a = journal()
  assert.ok(a.record('book') && a.stamps.has('book'))
  globalThis.window = {
    localStorage: {
      setItem() {
        throw Error('full')
      },
    },
  }
  const b = journal()
  assert.ok(b.record('book') && b.stamps.has('book'))
})

test('Every hotspot is distinct and reachable from its own floor', () => {
  const all = [...errands, ...sights]
  assert.equal(new Set(all.map((it) => it.id)).size, all.length)
  for (const item of all) {
    const [x, y, z] = item.center
    assert.equal(entryAt({ x, y, z }), item, item.id)
    assert.notEqual(entryAt({ x, y: y + 5, z }), item)
    if (item.site) assert.equal(places[item.site].name, item.name)
  }
  const atDoor = { x: -98, y: -10.74, z: -9 }
  assert.equal(entryAt(atDoor, false).id, 'herbGate')
  assert.equal(entryAt(atDoor, true), null)
})
