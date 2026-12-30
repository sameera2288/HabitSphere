import { describe, expect, it } from 'vitest'
import {
  calculateBestStreak,
  calculateHabitProgress,
  calculateHabitStreak,
  dateKey,
  getBestWeekday,
  getCategoryStats,
  getLongestOverallStreak,
  getOverallCompletionRate,
  getSleepFeedback,
  getTotalCheckIns,
  getTrendSeries,
  getValidCompletedIds,
  getWeeklyStats,
  shiftDays,
} from './metrics.js'

const now = new Date('2026-12-30T10:00:00')
const key = offset => dateKey(shiftDays(now, offset))

describe('metrics utilities', () => {
  const habits = [
    { id: 1, title: 'Meditation', category: 'Mindfulness' },
    { id: 2, title: 'Hydrate', category: 'Health' },
  ]
  const categoryColors = {
    Health: '#67a9e8',
    Fitness: '#e87688',
    Learning: '#e7a65b',
    Productivity: '#7185e8',
    Mindfulness: '#9b7bea',
    Personal: '#56b69b',
  }

  it('filters duplicate and orphaned habit IDs', () => {
    const validIds = new Set([1, 2])
    expect(getValidCompletedIds([1, 1, 999, 2, 'bad'], validIds)).toEqual([1, 2])
    expect(getValidCompletedIds(null, validIds)).toEqual([])
  })

  it('calculates habit streaks ending today or yesterday', () => {
    const completed = {
      [key(0)]: [1],
      [key(-1)]: [1, 2],
      [key(-2)]: [1, 2],
      [key(-4)]: [1],
    }
    expect(calculateHabitStreak(1, completed, now)).toBe(3)
    expect(calculateHabitStreak(2, completed, now)).toBe(2)
  })

  it('calculates rolling progress percentage and best streak', () => {
    const completed = {
      [key(0)]: [1],
      [key(-1)]: [1],
      [key(-2)]: [1, 2],
      [key(-3)]: [1],
      [key(-4)]: [1],
      [key(-5)]: [1],
      [key(-6)]: [1],
    }
    expect(calculateHabitProgress(1, completed, 7, now)).toBe(100)
    expect(calculateHabitProgress(2, completed, 7, now)).toBe(14)
    expect(calculateBestStreak(habits, completed, now)).toEqual({ streak: 7, habitTitle: 'Meditation' })
  })

  it('computes weekly stats, total check-ins, and longest overall streak ignoring deleted IDs', () => {
    const completed = {
      [key(0)]: [1, 2, 999],
      [key(-1)]: [1],
      [key(-2)]: [2],
      [key(-5)]: [1, 2],
      [key(-6)]: [1, 2],
      [key(-7)]: [1],
    }
    const weekly = getWeeklyStats(habits, completed, now)
    expect(weekly.days).toHaveLength(7)
    expect(weekly.days[6].done).toBe(2)
    expect(getTotalCheckIns(habits, completed)).toBe(9)
    expect(getLongestOverallStreak(habits, completed)).toBe(3)
    expect(getOverallCompletionRate(habits, completed, 7, now)).toBe(80)
  })

  it('computes trend series, category stats, best weekday, and sleep feedback', () => {
    const completed = {
      [key(0)]: [1, 2],
      [key(-1)]: [1],
      [key(-2)]: [1],
    }
    expect(getTrendSeries(habits, completed, 'Last 30 days', now)).toHaveLength(4)
    expect(getTrendSeries(habits, completed, 'Last 8 months', now)).toHaveLength(8)
    expect(getTrendSeries(habits, completed, 'This year', now)).toHaveLength(12)

    const catStats = getCategoryStats(habits, completed, categoryColors, now, 7)
    expect(catStats.find(c => c.name === 'Mindfulness')?.value).toBe(43)
    expect(catStats.find(c => c.name === 'Fitness')?.value).toBe(0)

    const bestDay = getBestWeekday(habits, completed)
    expect(bestDay?.avgPct).toBe(100)

    expect(getSleepFeedback(5).label).toBe('Short night')
    expect(getSleepFeedback(6.5).label).toBe('Fair rest')
    expect(getSleepFeedback(7.5).label).toBe('Restful night')
    expect(getSleepFeedback(10).label).toBe('Long rest')
  })
})
