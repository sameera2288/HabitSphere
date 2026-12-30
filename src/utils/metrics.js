const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_SINGLE = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const WEEKDAYS_LONG = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const dateKey = (date = new Date()) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const shiftDays = (baseDate, offsetDays) => {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate())
  d.setDate(d.getDate() + offsetDays)
  return d
}

const parseDateKey = key => new Date(`${key}T12:00:00`)

export const getValidCompletedIds = (dayIds, validIds) => {
  if (!Array.isArray(dayIds)) return []
  const seen = new Set()
  const result = []
  for (const id of dayIds) {
    if (validIds.has(id) && !seen.has(id)) {
      seen.add(id)
      result.push(id)
    }
  }
  return result
}

export const calculateHabitStreak = (habitId, completed = {}, now = new Date()) => {
  const todayStr = dateKey(now)
  const completedToday = Array.isArray(completed[todayStr]) && completed[todayStr].includes(habitId)
  let offset = completedToday ? 0 : -1
  let streak = 0
  while (offset >= -3650) {
    const key = dateKey(shiftDays(now, offset))
    const ids = completed[key]
    if (Array.isArray(ids) && ids.includes(habitId)) {
      streak += 1
      offset -= 1
    } else {
      break
    }
  }
  return streak
}

export const calculateHabitProgress = (habitId, completed = {}, days = 7, now = new Date()) => {
  if (days <= 0) return 0
  let hits = 0
  for (let i = 0; i < days; i += 1) {
    const key = dateKey(shiftDays(now, -i))
    if (Array.isArray(completed[key]) && completed[key].includes(habitId)) hits += 1
  }
  return Math.round((hits / days) * 100)
}

export const calculateBestStreak = (habits = [], completed = {}, now = new Date()) => {
  let best = { streak: 0, habitTitle: '' }
  for (const habit of habits) {
    const streak = calculateHabitStreak(habit.id, completed, now)
    if (streak > best.streak) best = { streak, habitTitle: habit.title }
  }
  return best
}

export const getLongestOverallStreak = (habits = [], completed = {}) => {
  const validIds = new Set(habits.map(h => h.id))
  if (!validIds.size) return 0
  const activeDates = Object.entries(completed || {})
    .filter(([, ids]) => getValidCompletedIds(ids, validIds).length > 0)
    .map(([key]) => key)
    .sort()
  if (!activeDates.length) return 0
  let longest = 1
  let current = 1
  for (let i = 1; i < activeDates.length; i += 1) {
    const prev = parseDateKey(activeDates[i - 1])
    const curr = parseDateKey(activeDates[i])
    const diffDays = Math.round((curr - prev) / 86400000)
    if (diffDays === 1) {
      current += 1
      if (current > longest) longest = current
    } else if (diffDays > 1) {
      current = 1
    }
  }
  return longest
}

export const getWeeklyStats = (habits = [], completed = {}, now = new Date()) => {
  const validIds = new Set(habits.map(h => h.id))
  const total = habits.length
  const days = []
  for (let offset = -6; offset <= 0; offset += 1) {
    const d = shiftDays(now, offset)
    const key = dateKey(d)
    const done = getValidCompletedIds(completed?.[key], validIds).length
    const pct = total ? Math.round((done / total) * 100) : 0
    days.push({
      key,
      day: WEEKDAYS_SHORT[d.getDay()],
      single: WEEKDAYS_SINGLE[d.getDay()],
      done,
      total,
      pct,
    })
  }
  const doneSum = days.reduce((sum, d) => sum + d.done, 0)
  const avg = days.length ? doneSum / days.length : 0
  const consistency = total ? Math.round((avg / total) * 100) : 0

  let prevDoneSum = 0
  for (let offset = -13; offset <= -7; offset += 1) {
    const key = dateKey(shiftDays(now, offset))
    prevDoneSum += getValidCompletedIds(completed?.[key], validIds).length
  }
  const prevConsistency = total ? Math.round(((prevDoneSum / 7) / total) * 100) : 0
  return {
    days,
    avg: Number(avg.toFixed(1)),
    consistency,
    prevConsistency,
    deltaConsistency: consistency - prevConsistency,
  }
}

export const getTotalCheckIns = (habits = [], completed = {}) => {
  const validIds = new Set(habits.map(h => h.id))
  if (!validIds.size) return 0
  return Object.values(completed || {}).reduce(
    (sum, ids) => sum + getValidCompletedIds(ids, validIds).length,
    0,
  )
}

export const getCheckInsInRange = (habits = [], completed = {}, days = 30, now = new Date()) => {
  const validIds = new Set(habits.map(h => h.id))
  if (!validIds.size) return 0
  let total = 0
  for (let i = 0; i < days; i += 1) {
    const key = dateKey(shiftDays(now, -i))
    total += getValidCompletedIds(completed?.[key], validIds).length
  }
  return total
}

export const getOverallCompletionRate = (habits = [], completed = {}, days = 30, now = new Date()) => {
  const validIds = new Set(habits.map(h => h.id))
  if (!validIds.size) return 0
  let loggedDays = 0
  let pctSum = 0
  for (let i = 0; i < days; i += 1) {
    const key = dateKey(shiftDays(now, -i))
    if (Object.prototype.hasOwnProperty.call(completed || {}, key)) {
      loggedDays += 1
      pctSum += getValidCompletedIds(completed[key], validIds).length / validIds.size
    }
  }
  if (!loggedDays) return 0
  return Math.round((pctSum / loggedDays) * 100)
}

export const getTrendSeries = (habits = [], completed = {}, period = 'Last 8 months', now = new Date()) => {
  const validIds = new Set(habits.map(h => h.id))
  const total = validIds.size

  if (period === 'Last 30 days') {
    return [0, 1, 2, 3].map(weekIdx => {
      const startOffset = -27 + weekIdx * 7
      let loggedDays = 0
      let pctSum = 0
      for (let d = 0; d < 7; d += 1) {
        const key = dateKey(shiftDays(now, startOffset + d))
        if (total && Object.prototype.hasOwnProperty.call(completed || {}, key)) {
          loggedDays += 1
          pctSum += getValidCompletedIds(completed[key], validIds).length / total
        }
      }
      return {
        month: `Week ${weekIdx + 1}`,
        value: loggedDays ? Math.round((pctSum / loggedDays) * 100) : 0,
      }
    })
  }

  const months = []
  if (period === 'This year') {
    const year = now.getFullYear()
    for (let m = 0; m < 12; m += 1) months.push({ year, monthIndex: m, label: MONTHS_SHORT[m] })
  } else {
    for (let offset = -7; offset <= 0; offset += 1) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
      months.push({ year: d.getFullYear(), monthIndex: d.getMonth(), label: MONTHS_SHORT[d.getMonth()] })
    }
  }

  return months.map(({ year, monthIndex, label }) => {
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`
    const entries = Object.entries(completed || {}).filter(([key]) => key.startsWith(prefix))
    if (!total || !entries.length) return { month: label, value: 0 }
    const avgPct = entries.reduce((sum, [, ids]) => sum + getValidCompletedIds(ids, validIds).length / total, 0) / entries.length
    return { month: label, value: Math.round(avgPct * 100) }
  })
}

export const getCategoryStats = (habits = [], completed = {}, categoryColors = {}, now = new Date(), days = 7) => {
  const categories = ['Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Personal']
  return categories.map(name => {
    const group = habits.filter(h => h.category === name)
    if (!group.length) return { name, value: 0, count: 0, color: categoryColors[name] }
    const avgProgress = group.reduce(
      (sum, h) => sum + calculateHabitProgress(h.id, completed, days, now),
      0,
    ) / group.length
    return { name, value: Math.round(avgProgress), count: group.length, color: categoryColors[name] }
  })
}

export const getBestWeekday = (habits = [], completed = {}) => {
  const validIds = new Set(habits.map(h => h.id))
  if (!validIds.size) return null
  const buckets = Array.from({ length: 7 }, () => ({ sum: 0, count: 0 }))
  for (const [key, ids] of Object.entries(completed || {})) {
    const d = parseDateKey(key)
    if (Number.isNaN(d.getTime())) continue
    const done = getValidCompletedIds(ids, validIds).length
    buckets[d.getDay()].sum += done / validIds.size
    buckets[d.getDay()].count += 1
  }
  let best = null
  buckets.forEach((b, dayIndex) => {
    if (!b.count) return
    const avgPct = Math.round((b.sum / b.count) * 100)
    if (!best || avgPct > best.avgPct) best = { dayName: WEEKDAYS_LONG[dayIndex], avgPct }
  })
  return best
}

export const getSleepFeedback = hours => {
  const h = Number(hours) || 0
  if (h < 6) return { label: 'Short night', symbol: '↘' }
  if (h < 7) return { label: 'Fair rest', symbol: '→' }
  if (h <= 9) return { label: 'Restful night', symbol: '↗' }
  return { label: 'Long rest', symbol: '↗' }
}
