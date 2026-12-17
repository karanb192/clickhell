export const players = ['Human', 'Skydive', 'Claude', 'Other AI']
export const maxTime = 3600000
export const maxMoves = 150
export const time = ms => (ms / 1000).toFixed(3) + 's'

export function initial(course) {
  return {stage: 0, mask: course.stages[0].selected ?? 0, errors: 0}
}

export function apply(course, state, choice) {
  const task = course.stages[state.stage]
  if (!task || !Number.isInteger(choice) || choice < 0 || choice >= task.labels.length) return null
  if (task.selected != null && choice < task.labels.length - 1) {
    return {...state, mask: state.mask ^ (1 << choice)}
  }
  if (!task.advance(choice, state.mask)) return {...state, errors: state.errors + 1}
  const stage = state.stage + 1
  return {...state, stage, mask: course.stages[stage]?.selected ?? 0}
}

export function encode(id, course, player, moves) {
  return ['r1', id, course.version, player, ...moves.map(([choice, ms]) => choice + ms.toString(36))].join('.')
}

// Replaying legal moves verifies the finish, never the player's identity or clock.
export function decode(id, course, data) {
  if (typeof data !== 'string' || data.length > 1200) return null
  const [format, slug, version, player, ...steps] = data.split('.')
  if (format !== 'r1' || id !== slug || version !== String(course.version) ||
      !/^[0-3]$/.test(player) || steps.length > maxMoves) return null
  let state = initial(course)
  let ms = 0
  const marks = [], moves = []
  for (const step of steps) {
    if (!/^[0-9][0-9a-z]{1,5}$/.test(step)) return null
    const choice = Number(step[0])
    const next = parseInt(step.slice(1), 36)
    if (next < ms || next > maxTime) return null
    ms = next
    state = apply(course, state, choice)
    if (!state) return null
    moves.push([choice, ms])
    if (state.stage > marks.length) marks.push(ms)
  }
  if (marks.length !== course.stages.length || !ms) return null
  return {player: Number(player), marks, moves, ms, errors: state.errors, data}
}

