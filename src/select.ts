import type { Group } from './store.js'

/**
 * Claude in Chrome names its group "Claude", prefixed with a status emoji
 * (✅ done, ⌛ working) and sometimes suffixed with the task, e.g.
 * "✅Claude dev tools MCP installation" or "Claude (MCP)".
 */
export const CLAUDE_PATTERN = /^[^\p{L}\p{N}]*claude\b/iu

export interface Selection {
  all?: boolean
  claude?: boolean
  match?: string
  regex?: string
  duplicates?: boolean
}

/**
 * Of the groups sharing a title, the copy to keep: the one with the most tabs,
 * the first of them on a tie. A session manager that restores a group makes a
 * new one each time, and Chrome saves every one of them.
 */
export function keepers (groups: Group[]): Set<Group> {
  const best = new Map<string, Group>()
  for (const group of groups) {
    const kept = best.get(group.title)
    if (kept === undefined || group.tabs.length > kept.tabs.length) best.set(group.title, group)
  }
  return new Set(best.values())
}

export type Match = (group: Group, index: number, groups: Group[]) => boolean

/** The returned predicate is for `groups.filter(...)`: `--duplicates` needs the whole list. */
export function selector (selection: Selection): Match {
  const chosen = [selection.all, selection.claude, selection.match, selection.regex, selection.duplicates].filter(Boolean)
  if (chosen.length === 0) throw new Error('nothing selected - pass --all, --claude, --duplicates, --match <text> or --regex <pattern>')
  if (chosen.length > 1) throw new Error('pick one of --all, --claude, --duplicates, --match, --regex')

  if (selection.all) return () => true
  if (selection.claude) return (group) => CLAUDE_PATTERN.test(group.title)
  if (selection.duplicates) {
    const kept = new WeakMap<Group[], Set<Group>>()
    return (group, _index, groups) => {
      let keep = kept.get(groups)
      if (keep === undefined) { keep = keepers(groups); kept.set(groups, keep) }
      return !keep.has(group)
    }
  }
  if (selection.regex !== undefined) {
    const pattern = new RegExp(selection.regex, 'iu')
    return (group) => pattern.test(group.title)
  }
  const needle = (selection.match as string).toLowerCase()
  return (group) => group.title.toLowerCase().includes(needle)
}
