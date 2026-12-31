import { describe, expect, it } from 'vitest'
import { prefsSyncTabGroups } from '../src/browsers.js'

describe('prefsSyncTabGroups', () => {
  it('is false without preferences or sync settings', () => {
    expect(prefsSyncTabGroups(null)).toBe(false)
    expect(prefsSyncTabGroups({})).toBe(false)
    expect(prefsSyncTabGroups({ sync: {} })).toBe(false)
  })

  it('sees full sync and the top-level tab group flag', () => {
    expect(prefsSyncTabGroups({ sync: { keep_everything_synced: true } })).toBe(true)
    expect(prefsSyncTabGroups({ sync: { saved_tab_groups: true } })).toBe(true)
  })

  it('sees the per-account setting of a signed-in profile', () => {
    const on = { sync: { selected_types_per_account: { hash: { 'sync.saved_tab_groups': true, 'sync.tabs': true } } } }
    const off = { sync: { selected_types_per_account: { hash: { 'sync.saved_tab_groups': false, 'sync.tabs': true } } } }
    expect(prefsSyncTabGroups(on)).toBe(true)
    expect(prefsSyncTabGroups(off)).toBe(false)
  })
})
