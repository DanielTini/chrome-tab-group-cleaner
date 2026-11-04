import { describe, expect, it } from 'vitest'
import type { Profile } from '../src/browsers.js'
import { parseWindowTitles, profileFor, windowTitleFor } from '../src/restart.js'

const profile = (dir: string, name: string, given: string): Profile =>
  ({ dir, name, given, account: '', db: '', syncsTabGroups: false })

const profiles = [
  profile('Default', 'fullstackoptimization.com', 'franz'),
  profile('Profile 2', 'Franz', 'Franz'),
  profile('Profile 9', 'example.com', 'Franz'),
  profile('Profile 8', 'fullstackoptimization.com', 'Arti')
]

describe('profileFor', () => {
  it('prefers a profile name over another profile\'s given name', () => {
    expect(profileFor('Franz', profiles).dir).toBe('Profile 2')
  })

  it('resolves the managed-profile label "<given> (<name>)"', () => {
    expect(profileFor('Arti (fullstackoptimization.com)', profiles).dir).toBe('Profile 8')
  })

  it('refuses a label that two profile names share', () => {
    expect(() => profileFor('fullstackoptimization.com', profiles)).toThrow(/matches 2 profiles/)
  })

  it('refuses a label no profile carries', () => {
    expect(() => profileFor('Nobody', profiles)).toThrow(/cannot tell/)
  })
})

describe('window titles', () => {
  const hn = 'Told to reboot a server, it destroyed systemd, destroyed containers | Hacker News - Google Chrome - Franz'
  const raw = `${hn}\nSecond \u2026 page - Google Chrome - Arti (fullstackoptimization.com)\n`

  it('keeps commas, ellipses and pipes inside one title', () => {
    expect(parseWindowTitles(raw)).toEqual([hn, 'Second \u2026 page - Google Chrome - Arti (fullstackoptimization.com)'])
  })

  it('finds the window whose title starts with the active tab title', () => {
    const titles = parseWindowTitles(raw)
    const active = 'Told to reboot a server, it destroyed systemd, destroyed containers | Hacker News'
    expect(windowTitleFor(active, titles, 5)).toBe(hn)
  })

  it('falls back to the window at the same index', () => {
    expect(windowTitleFor('Unrelated', parseWindowTitles(raw), 1)).toContain('Second')
  })
})
