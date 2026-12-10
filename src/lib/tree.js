// The inventory hierarchy, spec Section 8: Total → Scope → Category → Area →
// Hotspot. Values come from the engine's base, so the tree follows the
// restatement and the scenario; the locked baseline is shown separately.

import { HOTSPOTS, SCOPE_LABELS } from '../data/hotspots.js'

// One grouping key per level below the total. The last level is the hotspot
// itself, which is a leaf.
const LEVELS = [
  { level: 'scope', key: (h) => String(h.scope), label: (h) => SCOPE_LABELS[h.scope] },
  { level: 'category', key: (h) => h.category, label: (h) => h.category },
  { level: 'area', key: (h) => h.area, label: (h) => h.area },
]

function groupBy(items, key) {
  const map = new Map()
  for (const item of items) {
    const k = key(item)
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(item)
  }
  return [...map.entries()]
}

/** Builds the tree for a given base (engine `model.base`). */
export function buildTree(base) {
  const value = (id) => base.byHotspot[id].total
  const flag = (id) => base.byHotspot[id].flag

  const totals = (items) => ({
    value: items.reduce((a, h) => a + value(h.id), 0),
    flag: items.reduce((a, h) => a + flag(h.id), 0),
    hotspotIds: items.map((h) => h.id),
  })

  function build(id, name, depth, items) {
    // Past the last grouping level, the children are the hotspots themselves.
    if (depth >= LEVELS.length) {
      return {
        id,
        name,
        level: LEVELS[LEVELS.length - 1].level,
        ...totals(items),
        children: items
          .slice()
          .sort((a, b) => value(b.id) - value(a.id))
          .map((h) => ({
            id: h.id,
            name: h.name,
            level: 'hotspot',
            value: value(h.id),
            flag: flag(h.id),
            hotspotIds: [h.id],
            children: null,
          })),
      }
    }
    const spec = LEVELS[depth]
    return {
      id,
      name,
      level: depth === 0 ? 'total' : LEVELS[depth - 1].level,
      ...totals(items),
      children: groupBy(items, spec.key).map(([k, group]) => build(
        `${id}/${spec.level}:${k}`, spec.label(group[0]), depth + 1, group,
      )),
    }
  }

  const root = build('total', 'Total', 0, HOTSPOTS)
  root.value = base.total
  root.flag = base.flag
  return root
}

/** Follows a path of ids from the root. */
export function nodeAt(root, path) {
  let node = root
  for (const id of path) {
    const next = node.children?.find((c) => c.id === id)
    if (!next) break
    node = next
  }
  return node
}

/** The chain of nodes from root to the given path, for the breadcrumb. */
export function trail(root, path) {
  const out = [root]
  let node = root
  for (const id of path) {
    const next = node.children?.find((c) => c.id === id)
    if (!next) break
    node = next
    out.push(node)
  }
  return out
}

/** A node is a leaf when it has no children: that is a hotspot. */
export function isLeaf(node) {
  return !node.children || node.children.length === 0
}

/**
 * Descending into a level that holds a single non-leaf child would make the
 * user click through a block that is the whole level, so those are passed
 * through in one step. The breadcrumb still lists every level.
 */
export function descendPath(root, path, childId) {
  const next = [...path, childId]
  let node = nodeAt(root, next)
  while (node.children && node.children.length === 1 && !isLeaf(node.children[0])) {
    next.push(node.children[0].id)
    node = nodeAt(root, next)
  }
  return next
}
