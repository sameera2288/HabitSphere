import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'
import { STORAGE_KEY } from './data/seed.js'
import { dateKey } from './utils/metrics.js'

const renderApp = (initialRoute = '/') => render(
  <MemoryRouter initialEntries={[initialRoute]}>
    <App />
  </MemoryRouter>,
)

describe('HabitSphere App', () => {
  it('routes between pages and preserves the search query on Enter', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const search = screen.getByPlaceholderText('Search anything...')
    await user.type(search, 'meditation{Enter}')

    expect(await screen.findByText('Make consistency your superpower')).toBeInTheDocument()
    expect(screen.getByText('Morning meditation')).toBeInTheDocument()
    expect(screen.queryByText('Read 20 pages')).not.toBeInTheDocument()
  })

  it('cleans up orphaned completion IDs when deleting a habit', async () => {
    const user = userEvent.setup()
    const today = dateKey()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      habits: [
        { id: 1, title: 'Morning meditation', category: 'Mindfulness', icon: 'Flower2', color: '#9b7bea', frequency: 'Daily', reminder: '7:00 AM', duration: '10 min' },
        { id: 2, title: 'Read 20 pages', category: 'Learning', icon: 'BookOpen', color: '#e7a65b', frequency: 'Daily', reminder: '8:30 PM', duration: '20 min' },
      ],
      completed: { [today]: [1, 2] },
      goals: [],
      tasks: [],
    }))

    renderApp('/habits')
    const habitCard = screen.getByText('Morning meditation').closest('section')
    await user.click(within(habitCard).getByTitle('Delete habit'))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Delete habit' }))

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.habits).toHaveLength(1)
    expect(saved.completed[today]).toEqual([2])
  })

  it('rejects whitespace-only habit names in the modal form', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(screen.getByRole('button', { name: /new habit/i }))
    const dialog = screen.getByRole('dialog')
    const input = within(dialog).getByPlaceholderText(/mindful walk/i)
    await user.type(input, '   ')
    await user.click(within(dialog).getByRole('button', { name: /create habit/i }))

    expect(within(dialog).getByRole('alert')).toHaveTextContent(/please enter a habit name/i)
  })

  it('persists profile settings and updates calendar first day of week', async () => {
    const user = userEvent.setup()
    renderApp('/settings')

    const nameInput = screen.getByLabelText('Full name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Samira Patel')
    await user.selectOptions(screen.getByLabelText('First day of week'), 'Monday')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).profile.fullName).toBe('Samira Patel')

    await user.click(screen.getByRole('button', { name: 'Habit Calendar' }))
    const weekdays = document.querySelectorAll('.calendar-weekday')
    expect(weekdays[0]).toHaveTextContent('Mon')
  })

  it('allows backfilling habits directly from Habit Calendar', async () => {
    const user = userEvent.setup()
    const today = dateKey()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      habits: [
        { id: 1, title: 'Daily stretch', category: 'Fitness', icon: 'Dumbbell', color: '#e87688', frequency: 'Daily', reminder: '7:00 AM', duration: '10 min' },
      ],
      completed: {},
      goals: [],
      tasks: [],
    }))

    renderApp('/calendar')
    const toggleBtn = screen.getByRole('button', { name: `Mark Daily stretch for ${today}` })
    await user.click(toggleBtn)

    expect(screen.getByRole('button', { name: `Unmark Daily stretch for ${today}` })).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).completed[today]).toEqual([1])
  })

  it('clearly labels AI Assistant responses as demo mode mocks', () => {
    renderApp('/assistant')
    expect(screen.getAllByText('DEMO').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText(/demo mode · local mock replies/i)).toBeInTheDocument()
    expect(screen.getByText(/not live AI/i)).toBeInTheDocument()
  })

  it('preserves existing localStorage data while merging missing defaults', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      water: 3,
      settings: { reminders: false },
    }))

    renderApp('/')
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.water).toBe(3)
    expect(saved.settings.reminders).toBe(false)
    expect(saved.settings.privacy).toBe(true)
    expect(saved.waterTarget).toBe(8)
    expect(saved.profile.fullName).toBe('Alex Morgan')
  })
})
