import {
  Activity, BarChart3, BookOpen, Brain, CalendarDays, CheckCircle2, Coffee,
  Droplets, Dumbbell, Flower2, Heart, Home, Leaf, Pencil, Settings, Sparkles, Target, Zap,
} from 'lucide-react'

export const navGroups = [
  {
    title: 'OVERVIEW',
    items: [
      ['Dashboard', Home],
      ['My Habits', CheckCircle2],
      ['Habit Calendar', CalendarDays],
      ['Goals', Target],
    ],
  },
  {
    title: 'YOUR LIFE',
    items: [
      ['Wellness', Heart],
      ['Productivity', Zap],
      ['AI Assistant', Sparkles],
    ],
  },
  {
    title: 'INSIGHTS',
    items: [
      ['Analytics', BarChart3],
      ['Settings', Settings],
    ],
  },
]

export const pageRoutes = {
  Dashboard: '/',
  'My Habits': '/habits',
  'Habit Calendar': '/calendar',
  Goals: '/goals',
  Wellness: '/wellness',
  Productivity: '/productivity',
  'AI Assistant': '/assistant',
  Analytics: '/analytics',
  Settings: '/settings',
}

export const routeToPage = Object.fromEntries(
  Object.entries(pageRoutes).map(([label, path]) => [path, label]),
)

export const pageTitles = {
  Dashboard: ['Your daily rhythm, reimagined', 'A little progress each day adds up to big results.'],
  'My Habits': ['Make consistency your superpower', 'Small actions. Meaningful change. Your habits, your way.'],
  'Habit Calendar': ['A month of showing up', 'Every dot is a small promise you kept to yourself.'],
  Goals: ['Big dreams, broken down', 'Turn your intentions into milestones worth celebrating.'],
  Wellness: ['Take care of your whole self', 'Your wellbeing is the foundation for everything else.'],
  Productivity: ['Make space for what matters', 'Focus on the work that moves you forward.'],
  'AI Assistant': ['Your personal growth companion', 'A thoughtful nudge, whenever you need one.'],
  Analytics: ['Your progress, in perspective', 'Notice the patterns. Celebrate how far you’ve come.'],
  Settings: ['Make HabitSphere feel like yours', 'Your preferences, your pace, your personal space.'],
}

export const categoryColors = {
  Health: '#67a9e8',
  Fitness: '#e87688',
  Learning: '#e7a65b',
  Productivity: '#7185e8',
  Mindfulness: '#9b7bea',
  Personal: '#56b69b',
  Wellness: '#56b69b',
}

export const iconMap = {
  Flower2, Droplets, BookOpen, Dumbbell, Target, Pencil, Heart, Activity, Brain, Coffee, Leaf,
}

export const defaultProfile = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  timeZone: 'Pacific Time (PT)',
  firstDayOfWeek: 'Sunday',
}

export const formatDate = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
export const formatTime = (date = new Date()) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const getFirstName = fullName => (fullName || 'Alex').trim().split(/\s+/)[0] || 'Alex'
export const getInitial = fullName => ((fullName || 'A').trim()[0] || 'A').toUpperCase()
