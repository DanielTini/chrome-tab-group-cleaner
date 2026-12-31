import { describe, expect, it } from 'vitest'
import { selector, CLAUDE_PATTERN } from '../src/select.js'
import type { Group } from '../src/store.js'

const group = (title: string, tabs = 0, guid = 'g'): Group => ({
  kind: 'group', guid, title, color: 1, position: 0, key: 'k',
  tabs: Array.from({ length: tabs }, (_, i) => ({ kind: 'tab' as const, guid: `t${i}`, groupGuid: guid, position: i, url: `https://example.com/${i}`, title: '', key: `k${i}` }))
})

describe('the Claude preset', () => {
  it('catches every shape the extension writes', () => {
    for (const title of ['✅Claude', '⌛Claude', 'Claude', 'Claude (MCP)', '✅Claude dev tools MCP installation']) {
      expect(CLAUDE_PATTERN.test(title), title).toBe(true)
    }
  })

  it('leaves other groups alone', () => {
    for (const title of ['App Store analytics review', 'Claudia birthday', 'Anthropic Claude research', '']) {
      expect(CLAUDE_PATTERN.test(title), title).toBe(false)
    }
  })
})

describe('selector', () => {
  it('insists on exactly one selection', () => {
    expect(() => selector({})).toThrow(/nothing selected/)
    expect(() => selector({ all: true, claude: true })).toThrow(/pick one/)
    expect(() => selector({ duplicates: true, match: 'x' })).toThrow(/pick one/)
  })

  it('matches on substring, case-insensitively', () => {
    const match = selector({ match: 'CLAUDE' })
    expect([group('✅Claude'), group('Workshop')].filter(match).map((g) => g.title)).toEqual(['✅Claude'])
  })

  it('matches on a regex', () => {
    const match = selector({ regex: '^trail' })
    expect([group('Trail levels'), group('A trail')].filter(match).map((g) => g.title)).toEqual(['Trail levels'])
  })

  it('takes all but the fullest copy of each title with --duplicates', () => {
    const groups = [group('Logs', 2, 'a'), group('Logs', 3, 'b'), group('Logs', 3, 'c'), group('Solo', 1, 'd'), group('HR', 0, 'e'), group('HR', 0, 'f')]
    expect(groups.filter(selector({ duplicates: true })).map((g) => g.guid)).toEqual(['a', 'c', 'f'])
  })

  it('takes nothing with --duplicates when every title is unique', () => {
    expect([group('a'), group('b')].filter(selector({ duplicates: true }))).toHaveLength(0)
  })

  it('takes everything with --all', () => {
    expect([group('a'), group('b')].filter(selector({ all: true }))).toHaveLength(2)
  })
})
