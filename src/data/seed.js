import { dateKey } from '../utils/metrics.js'
import { defaultProfile } from './constants.js'

export const STORAGE_KEY = 'habitsphere-data'

export const makeSeed = () => {
  const d = new Date()
  const day = n => {
    const x = new Date(d)
    x.setDate(x.getDate() + n)
    return dateKey(x)
  }
  const habits = [
    { id: 1, title: 'Morning meditation', category: 'Mindfulness', icon: 'Flower2', color: '#9b7bea', frequency: 'Daily', reminder: '7:00 AM', duration: '10 min' },
    { id: 2, title: 'Drink 8 glasses of water', category: 'Health', icon: 'Droplets', color: '#67a9e8', frequency: 'Daily', reminder: '9:00 AM', duration: 'Throughout the day' },
    { id: 3, title: 'Read 20 pages', category: 'Learning', icon: 'BookOpen', color: '#e7a65b', frequency: 'Daily', reminder: '8:30 PM', duration: '20 min' },
    { id: 4, title: 'Morning workout', category: 'Fitness', icon: 'Dumbbell', color: '#e87688', frequency: 'Weekly', reminder: '6:30 AM', duration: '30 min' },
    { id: 5, title: 'Plan tomorrow', category: 'Productivity', icon: 'Target', color: '#7185e8', frequency: 'Daily', reminder: '9:00 PM', duration: '5 min' },
    { id: 6, title: 'Write in journal', category: 'Personal', icon: 'Pencil', color: '#56b69b', frequency: 'Daily', reminder: '9:15 PM', duration: '5 min' },
  ]
  const completed = {}
  ;[-6, -5, -4, -3, -2, -1, 0].forEach((offset, i) => {
    completed[day(offset)] = habits.filter((_, n) => (n + i) % 4 !== 0).map(h => h.id)
  })
  return {
    habits,
    completed,
    goals: [
      { id: 11, title: 'Read 12 books this year', category: 'Learning', current: 7, target: 12, due: day(38), color: '#9b7bea' },
      { id: 12, title: 'Run my first 10K', category: 'Fitness', current: 6, target: 10, due: day(66), color: '#efa071' },
      { id: 13, title: 'Build a mindful morning', category: 'Wellness', current: 18, target: 30, due: day(24), color: '#67bda3' },
    ],
    tasks: [
      { id: 21, title: 'Review weekly priorities', time: '9:00 AM', priority: 'High', done: true },
      { id: 22, title: 'Finish project proposal', time: '11:30 AM', priority: 'High', done: false },
      { id: 23, title: 'Take a proper lunch break', time: '1:00 PM', priority: 'Medium', done: false },
      { id: 24, title: 'Reply to team messages', time: '3:00 PM', priority: 'Low', done: false },
    ],
    water: 5,
    waterTarget: 8,
    sleep: 7.5,
    mood: 'Good',
    mindful: 12,
    theme: 'light',
    profile: { ...defaultProfile },
    settings: { reminders: true, weekly: true, privacy: true },
    chats: [
      {
        role: 'assistant',
        text: 'Good morning, Alex! ☀️ I’m a demo coach with local mock replies for now. Small, steady steps are creating a lovely rhythm. What would you like to focus on today?',
        time: 'Welcome',
      },
    ],
    chatThreads: [],
    notificationsRead: false,
  }
}

const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

export const loadData = () => {
  const seed = makeSeed()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw)
    if (!isPlainObject(parsed)) return seed
    return {
      ...seed,
      ...parsed,
      habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
      goals: Array.isArray(parsed.goals) ? parsed.goals : seed.goals,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      chats: Array.isArray(parsed.chats) ? parsed.chats : seed.chats,
      chatThreads: Array.isArray(parsed.chatThreads) ? parsed.chatThreads : seed.chatThreads,
      waterTarget: Number.isFinite(Number(parsed.waterTarget)) && Number(parsed.waterTarget) > 0
        ? Number(parsed.waterTarget)
        : seed.waterTarget,
      notificationsRead: Boolean(parsed.notificationsRead),
      completed: isPlainObject(parsed.completed) ? parsed.completed : seed.completed,
      profile: { ...defaultProfile, ...(isPlainObject(parsed.profile) ? parsed.profile : {}) },
      settings: { ...seed.settings, ...(isPlainObject(parsed.settings) ? parsed.settings : {}) },
    }
  } catch {
    return seed
  }
}
