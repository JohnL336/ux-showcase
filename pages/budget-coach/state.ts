import { useEffect, useMemo, useState } from 'react'
import type { BucketKey } from './budgetCoachTheme'

export type { BucketKey }

export const BUCKET_KEYS: BucketKey[] = ['needs', 'wants', 'savings']

export const BUCKET_INFO: Record<BucketKey, { label: string; short: string; examples: string; ask: string }> = {
  needs: {
    label: 'Needs',
    short: 'Bills you have to pay',
    examples: 'Rent, groceries, utilities, transport, minimum debt payments',
    ask: 'Would you still pay it if money got tight next month?',
  },
  wants: {
    label: 'Wants',
    short: 'Nice to have',
    examples: 'Eating out, streaming, hobbies, shopping, weekends away',
    ask: 'Could you pause it for a month without real trouble?',
  },
  savings: {
    label: 'Savings',
    short: 'Money for future you',
    examples: 'Emergency fund, goals, extra debt payments',
    ask: 'Does it make next year easier?',
  },
}

export type Split = Record<BucketKey, number>
export const RECOMMENDED_SPLIT: Split = { needs: 50, wants: 30, savings: 20 }

export type Goal = { id: string; name: string; emoji: string; target: number; saved: number; targetMonth: string }
export type Expense = { id: string; amount: number; bucket: BucketKey; note: string; date: string; goalId?: string }

export type AppState = {
  onboarded: boolean
  income: number
  split: Split
  goals: Goal[]
  expenses: Expense[]
  lessonsDone: string[]
}

export const EMPTY_STATE: AppState = {
  onboarded: false,
  income: 0,
  split: RECOMMENDED_SPLIT,
  goals: [],
  expenses: [],
  lessonsDone: [],
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------

export const uid = () => Math.random().toString(36).slice(2, 10)

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const fmt = (n: number) => currency.format(Math.round(n))

export const monthKey = (d: Date = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export function monthLabel(ym: string, long = false) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: long ? 'long' : 'short', year: 'numeric' })
}

/** Whole months from this month until the target month (at least 1). */
export function monthsUntil(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  const now = new Date()
  return Math.max(1, (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth()))
}

export const monthlyNeeded = (target: number, saved: number, ym: string) =>
  Math.ceil(Math.max(0, target - saved) / monthsUntil(ym))

/** The next `count` months, starting next month, as YYYY-MM. */
export function monthOptions(count = 36) {
  const now = new Date()
  return Array.from({ length: count }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() + 1 + i, 1)))
}

export function addMonths(n: number) {
  const now = new Date()
  return monthKey(new Date(now.getFullYear(), now.getMonth() + n, 1))
}

export function daysLeftInMonth() {
  const now = new Date()
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return last - now.getDate() + 1
}

export const planned = (s: AppState, b: BucketKey) => Math.round((s.income * s.split[b]) / 100)

export const thisMonth = (s: AppState) => s.expenses.filter((e) => e.date.startsWith(monthKey()))

export const spent = (s: AppState, b: BucketKey) =>
  thisMonth(s)
    .filter((e) => e.bucket === b)
    .reduce((sum, e) => sum + e.amount, 0)

// ---------------------------------------------------------------------------------------------
// Demo data ("Explore with sample numbers")
// ---------------------------------------------------------------------------------------------

function daysAgo(n: number) {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - n), 12)
  return d.toISOString()
}

export function demoState(): AppState {
  const emergency = uid()
  const trip = uid()
  return {
    onboarded: true,
    income: 4200,
    split: RECOMMENDED_SPLIT,
    goals: [
      { id: emergency, name: 'Emergency fund', emoji: '🛡️', target: 6300, saved: 1450, targetMonth: addMonths(14) },
      { id: trip, name: 'Weekend in Lisbon', emoji: '✈️', target: 1200, saved: 380, targetMonth: addMonths(6) },
    ],
    expenses: [
      { id: uid(), amount: 1350, bucket: 'needs', note: 'Rent', date: daysAgo(11) },
      { id: uid(), amount: 96, bucket: 'needs', note: 'Groceries', date: daysAgo(3) },
      { id: uid(), amount: 64, bucket: 'needs', note: 'Electricity', date: daysAgo(8) },
      { id: uid(), amount: 42, bucket: 'wants', note: 'Dinner with friends', date: daysAgo(2) },
      { id: uid(), amount: 16, bucket: 'wants', note: 'Streaming', date: daysAgo(9) },
      { id: uid(), amount: 120, bucket: 'savings', note: 'Added to Emergency fund', date: daysAgo(10), goalId: emergency },
    ],
    lessonsDone: [],
  }
}

// ---------------------------------------------------------------------------------------------
// Store (localStorage, no sign-up)
// ---------------------------------------------------------------------------------------------

const KEY = 'budget-coach:v1'

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...EMPTY_STATE, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return EMPTY_STATE
}

export function useAppState() {
  const [state, setState] = useState<AppState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable */
    }
  }, [state])

  const actions = useMemo(
    () => ({
      finishOnboarding: (income: number, split: Split, goal?: Goal) =>
        setState((s) => ({ ...s, onboarded: true, income, split, goals: goal ? [goal, ...s.goals] : s.goals })),
      loadDemo: () => setState(demoState()),
      reset: () => setState(EMPTY_STATE),
      setPlan: (income: number, split: Split) => setState((s) => ({ ...s, income, split })),
      addGoal: (goal: Goal) => setState((s) => ({ ...s, goals: [...s.goals, goal] })),
      removeGoal: (id: string) => setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) })),
      addExpense: (e: Omit<Expense, 'id' | 'date'>) =>
        setState((s) => ({ ...s, expenses: [{ ...e, id: uid(), date: new Date().toISOString() }, ...s.expenses] })),
      removeExpense: (id: string) =>
        setState((s) => {
          const e = s.expenses.find((x) => x.id === id)
          return {
            ...s,
            expenses: s.expenses.filter((x) => x.id !== id),
            goals: e?.goalId
              ? s.goals.map((g) => (g.id === e.goalId ? { ...g, saved: Math.max(0, g.saved - e.amount) } : g))
              : s.goals,
          }
        }),
      addToGoal: (goalId: string, amount: number) =>
        setState((s) => {
          const goal = s.goals.find((g) => g.id === goalId)
          if (!goal) return s
          return {
            ...s,
            goals: s.goals.map((g) => (g.id === goalId ? { ...g, saved: g.saved + amount } : g)),
            expenses: [
              { id: uid(), amount, bucket: 'savings', note: `Added to ${goal.name}`, date: new Date().toISOString(), goalId },
              ...s.expenses,
            ],
          }
        }),
      completeLesson: (id: string) =>
        setState((s) => (s.lessonsDone.includes(id) ? s : { ...s, lessonsDone: [...s.lessonsDone, id] })),
    }),
    [],
  )

  return { state, ...actions }
}

export type Store = ReturnType<typeof useAppState>
