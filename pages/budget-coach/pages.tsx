import type { ReactNode } from 'react'
import { Box, Button, Card, CardContent, Chip, IconButton, LinearProgress, List, ListItemButton, ListItemIcon, ListItemText, Stack, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { BucketDot, ProgressRing, SplitBar, TipCard } from './components'
import { freeSavings } from './dialogs'
import { LESSONS } from './lessons'
import {
  BUCKET_INFO,
  BUCKET_KEYS,
  daysLeftInMonth,
  fmt,
  monthKey,
  monthLabel,
  monthlyNeeded,
  planned,
  spent,
  thisMonth,
  type Expense,
  type Goal,
  type Store,
} from './state'

export type Tab = 'home' | 'budget' | 'goals' | 'learn'

export type UI = {
  go: (t: Tab) => void
  openExpense: () => void
  openAddToGoal: (id: string) => void
  openNewGoal: () => void
  openPlan: () => void
  openLesson: (id: string) => void
}

type PageProps = { store: Store; ui: UI }

function PageHeader({ overline, title, action }: { overline?: string; title: string; action?: ReactNode }) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-end', justifyContent: 'space-between', mb: { xs: 2.5, md: 3.5 } }}>
      <Box>
        {overline && (
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>
            {overline}
          </Typography>
        )}
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
      </Box>
      {action}
    </Stack>
  )
}

const cardTitle = (text: string, action?: ReactNode) => (
  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, minHeight: 32 }}>
    <Typography variant="h4" component="h2">
      {text}
    </Typography>
    {action}
  </Stack>
)

// ---------------------------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------------------------

export function HomePage({ store, ui }: PageProps) {
  const theme = useTheme()
  const s = store.state
  const flexPlan = planned(s, 'needs') + planned(s, 'wants')
  const flexSpent = spent(s, 'needs') + spent(s, 'wants')
  const left = flexPlan - flexSpent
  const pct = flexPlan ? (flexSpent / flexPlan) * 100 : 0
  const days = daysLeftInMonth()
  const ringColor = pct > 100 ? theme.palette.error.main : pct > 85 ? theme.palette.warning.main : theme.palette.primary.main
  const savedThisMonth = spent(s, 'savings')

  // Setup checklist: finishing setup on the home screen, not in a long onboarding (Rocket Money, N26, Chime).
  const checklist = [
    { label: 'Make your budget', done: true, onClick: () => ui.go('budget') },
    { label: 'Set your first goal', done: s.goals.length > 0, onClick: ui.openNewGoal },
    { label: 'Log your first expense', done: s.expenses.some((e) => !e.goalId), onClick: ui.openExpense },
    { label: 'Finish a 2-minute lesson', done: s.lessonsDone.length > 0, onClick: () => ui.openLesson(LESSONS.find((l) => !s.lessonsDone.includes(l.id))?.id ?? LESSONS[0].id) },
    {
      label: 'Put money toward a goal',
      done: s.goals.some((g) => g.saved > 0),
      onClick: () => (s.goals[0] ? ui.openAddToGoal(s.goals[0].id) : ui.openNewGoal()),
    },
  ]
  const doneCount = checklist.filter((c) => c.done).length
  const nextLesson = LESSONS.find((l) => !s.lessonsDone.includes(l.id))

  return (
    <>
      <PageHeader
        overline={monthLabel(monthKey(), true)}
        title="Your month at a glance"
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />} onClick={ui.openExpense} sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
            Log expense
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.25fr) minmax(0, 1fr)' }, gap: 2.5 }}>
        {/* Left to spend: one big number plus a ring (Monzo summary pattern) */}
        <Card>
          <CardContent>
            <Stack direction={{ xs: 'column', sm: 'row', md: 'column', lg: 'row' }} spacing={{ xs: 2.5, sm: 4, md: 2.5, lg: 4 }} sx={{ alignItems: 'center' }}>
              <ProgressRing value={pct} size={168} color={ringColor}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  {left >= 0 ? 'Left to spend' : 'Over budget'}
                </Typography>
                <Typography variant="h3" component="p" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(Math.abs(left))}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  of {fmt(flexPlan)}
                </Typography>
              </ProgressRing>
              <Stack spacing={1.5} sx={{ flexGrow: 1, width: '100%' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {days} days left this month
                  </Typography>
                  <Typography variant="h4" component="p">
                    {left > 0 ? `About ${fmt(left / days)} a day` : 'Time to pause wants'}
                  </Typography>
                </Box>
                <Chip
                  label={`${fmt(savedThisMonth)} of ${fmt(planned(s, 'savings'))} saved this month`}
                  color={savedThisMonth >= planned(s, 'savings') ? 'success' : 'default'}
                  variant="outlined"
                  sx={{ alignSelf: 'flex-start', bgcolor: 'background.paper' }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Needs + wants only. Savings are tracked separately so they never feel like spending money.
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {doneCount < checklist.length ? (
          <Card>
            <CardContent>
              {cardTitle('Getting started', <Typography variant="subtitle2" sx={{ color: 'primary.main' }}>{doneCount}/{checklist.length}</Typography>)}
              <LinearProgress variant="determinate" value={(doneCount / checklist.length) * 100} sx={{ mb: 1.5 }} />
              <List disablePadding sx={{ mx: -1 }}>
                {checklist.map((c) => (
                  <ListItemButton
                    key={c.label}
                    onClick={c.onClick}
                    disabled={c.done}
                    sx={{ px: 1, py: 0.75, '&.Mui-disabled': { opacity: 1 } }}
                  >
                    <ListItemIcon sx={{ minWidth: 32, color: c.done ? 'primary.main' : '#B7C0B9' }}>
                      {c.done ? <CheckCircleRoundedIcon sx={{ fontSize: 20 }} /> : <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 20 }} />}
                    </ListItemIcon>
                    <ListItemText
                      primary={c.label}
                      slotProps={{
                        primary: {
                          variant: 'body2',
                          sx: { fontWeight: c.done ? 400 : 600, color: c.done ? 'text.secondary' : 'text.primary', textDecoration: c.done ? 'line-through' : 'none' },
                        },
                      }}
                    />
                    {!c.done && <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} htmlColor="#56635C" />}
                  </ListItemButton>
                ))}
              </List>
            </CardContent>
          </Card>
        ) : (
          <Card sx={{ bgcolor: 'primary.light', border: 0 }}>
            <CardContent>
              {cardTitle('You’re all set 🎉')}
              <Typography variant="body2">
                Next habit: check in once a week, log anything you forgot, and move money to your goals right after payday.
              </Typography>
            </CardContent>
          </Card>
        )}

        {nextLesson && (
          <Card>
            <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box sx={{ width: 56, height: 56, borderRadius: '16px', bgcolor: 'secondary.light', display: 'grid', placeItems: 'center', fontSize: 28, flexShrink: 0 }} aria-hidden>
                {nextLesson.emoji}
              </Box>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Next lesson · {nextLesson.minutes} min
                </Typography>
                <Typography variant="h5" component="p">
                  {nextLesson.title}
                </Typography>
              </Box>
              <Button variant="outlined" onClick={() => ui.openLesson(nextLesson.id)} sx={{ flexShrink: 0 }}>
                Start
              </Button>
            </CardContent>
          </Card>
        )}

        <Card sx={{ gridRow: { md: nextLesson ? 'span 2' : 'auto' } }}>
          <CardContent>
            {cardTitle('Goals', <Button size="small" endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => ui.go('goals')}>See all</Button>)}
            {s.goals.length === 0 ? (
              <EmptyGoals onCreate={ui.openNewGoal} />
            ) : (
              <Stack spacing={2.5}>
                {s.goals.slice(0, 3).map((g) => (
                  <GoalRow key={g.id} goal={g} onAdd={() => ui.openAddToGoal(g.id)} />
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            {cardTitle('Recent activity', <Button size="small" endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => ui.go('budget')}>Budget</Button>)}
            <ExpenseList expenses={thisMonth(s).slice(0, 5)} onLog={ui.openExpense} />
          </CardContent>
        </Card>
      </Box>
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Budget
// ---------------------------------------------------------------------------------------------

export function BudgetPage({ store, ui }: PageProps) {
  const theme = useTheme()
  const s = store.state
  return (
    <>
      <PageHeader
        overline={`${monthLabel(monthKey(), true)} · ${fmt(s.income)} take-home`}
        title="Budget"
        action={
          <Button variant="outlined" startIcon={<EditRoundedIcon sx={{ fontSize: 16 }} />} onClick={ui.openPlan}>
            Edit plan
          </Button>
        }
      />

      <Box sx={{ mb: 2.5 }}>
        <SplitBar split={s.split} height={10} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
        {BUCKET_KEYS.map((b) => {
          const plan = planned(s, b)
          const used = spent(s, b)
          const remaining = plan - used
          const over = remaining < 0
          return (
            <Card key={b}>
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
                  <BucketDot bucket={b} size={12} />
                  <Typography variant="h5" component="h2" sx={{ flexGrow: 1 }}>
                    {BUCKET_INFO[b].label}
                  </Typography>
                  <Chip size="small" label={`${s.split[b]}%`} />
                </Stack>
                <Typography variant="h3" component="p" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(used)}
                  <Typography component="span" variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    {' '}
                    / {fmt(plan)}
                  </Typography>
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={plan ? Math.min(100, (used / plan) * 100) : 0}
                  sx={{ my: 1.5, '& .MuiLinearProgress-bar': { bgcolor: over ? 'error.main' : theme.palette.bucket[b] } }}
                />
                <Typography variant="subtitle2" sx={{ color: over ? 'error.main' : 'text.primary' }}>
                  {b === 'savings'
                    ? remaining > 0
                      ? `${fmt(remaining)} still to save`
                      : 'Savings target hit 🎉'
                    : over
                      ? `${fmt(-remaining)} over`
                      : `${fmt(remaining)} left`}
                </Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {BUCKET_INFO[b].examples}
                </Typography>
              </CardContent>
            </Card>
          )
        })}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: 2.5, mt: 2.5, alignItems: 'start' }}>
        <Card>
          <CardContent>
            {cardTitle('This month', <Button size="small" startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />} onClick={ui.openExpense}>Log expense</Button>)}
            <ExpenseList expenses={thisMonth(s)} onLog={ui.openExpense} onDelete={store.removeExpense} />
          </CardContent>
        </Card>
        <TipCard title="How to read this">
          <p>Overspent a bucket? That's useful information, not a failure. Move money from wants, or adjust next month's plan.</p>
          <p>Savings show money you've put toward goals this month.</p>
        </TipCard>
      </Box>
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Goals
// ---------------------------------------------------------------------------------------------

export function GoalsPage({ store, ui }: PageProps) {
  const s = store.state
  const total = s.goals.reduce((sum, g) => sum + g.saved, 0)
  const available = freeSavings(s)
  const emergencyLesson = !s.lessonsDone.includes('emergency-fund')

  return (
    <>
      <PageHeader
        overline="Savings"
        title="Goals"
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />} onClick={ui.openNewGoal}>
            New goal
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5, mb: 2.5 }}>
        <Stat label="Total saved" value={fmt(total)} />
        <Stat label="Monthly savings plan" value={fmt(planned(s, 'savings'))} />
        <Box sx={{ gridColumn: { xs: 'span 2', md: 'auto' } }}>
          <Stat label="Not assigned to a goal" value={fmt(available)} hint={available > 0 ? 'Room for another goal' : 'Fully assigned'} />
        </Box>
      </Box>

      {s.goals.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyGoals onCreate={ui.openNewGoal} />
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {s.goals.map((g) => (
            <Card key={g.id}>
              <CardContent>
                <GoalRow goal={g} onAdd={() => ui.openAddToGoal(g.id)} detailed />
                <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 1 }}>
                  <Button size="small" color="inherit" onClick={() => store.removeGoal(g.id)} sx={{ color: 'text.secondary' }}>
                    Remove
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {emergencyLesson && (
        <Card sx={{ mt: 2.5, bgcolor: 'secondary.light', border: 0 }}>
          <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: 32 }} aria-hidden>
              🛡️
            </Typography>
            <Box sx={{ flexGrow: 1, minWidth: 200 }}>
              <Typography variant="h5" component="p">
                Not sure which goal comes first?
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                A 3-minute lesson on emergency funds.
              </Typography>
            </Box>
            <Button variant="contained" color="secondary" onClick={() => ui.openLesson('emergency-fund')}>
              Start lesson
            </Button>
          </CardContent>
        </Card>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Learn
// ---------------------------------------------------------------------------------------------

export function LearnPage({ store, ui }: PageProps) {
  const done = store.state.lessonsDone
  return (
    <>
      <PageHeader overline="Money basics" title="Learn" />
      <Card sx={{ mb: 2.5 }}>
        <CardContent>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle1">
              {done.length} of {LESSONS.length} lessons done
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              ~{LESSONS.reduce((s, l) => s + l.minutes, 0)} min total
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={(done.length / LESSONS.length) * 100} />
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
        {LESSONS.map((l, i) => {
          const isDone = done.includes(l.id)
          const isNext = !isDone && LESSONS.findIndex((x) => !done.includes(x.id)) === i
          return (
            <Card key={l.id} sx={{ borderColor: isNext ? 'primary.main' : undefined, borderWidth: isNext ? 2 : 1 }}>
              <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Box sx={{ width: 52, height: 52, borderRadius: '16px', bgcolor: isDone ? 'primary.light' : 'secondary.light', display: 'grid', placeItems: 'center', fontSize: 26, flexShrink: 0 }} aria-hidden>
                  {l.emoji}
                </Box>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.25 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Lesson {i + 1} · {l.minutes} min
                    </Typography>
                    {isDone && <Chip size="small" label="Done" color="primary" sx={{ height: 20, fontSize: 11 }} />}
                    {isNext && <Chip size="small" label="Up next" color="secondary" sx={{ height: 20, fontSize: 11 }} />}
                  </Stack>
                  <Typography variant="h5" component="h2">
                    {l.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    {l.summary}
                  </Typography>
                  <Button size="small" variant={isNext ? 'contained' : 'text'} onClick={() => ui.openLesson(l.id)} sx={{ mt: 1.5, ml: isNext ? 0 : -1 }}>
                    {isDone ? 'Review' : 'Start lesson'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )
        })}
      </Box>
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------------------------

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
        <Typography variant="h3" component="p" sx={{ mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>
          {value}
        </Typography>
        {hint && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {hint}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

function GoalRow({ goal, onAdd, detailed = false }: { goal: Goal; onAdd: () => void; detailed?: boolean }) {
  const pct = Math.min(100, (goal.saved / goal.target) * 100)
  const funded = goal.saved >= goal.target
  const perMonth = monthlyNeeded(goal.target, goal.saved, goal.targetMonth)
  return (
    <Box>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box sx={{ width: 44, height: 44, borderRadius: '14px', bgcolor: 'secondary.light', display: 'grid', placeItems: 'center', fontSize: 22, flexShrink: 0 }} aria-hidden>
          {goal.emoji}
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap>
            {goal.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {fmt(goal.target)} by {monthLabel(goal.targetMonth)}
          </Typography>
        </Box>
        <Button size="small" variant="outlined" onClick={onAdd} disabled={funded} sx={{ flexShrink: 0 }}>
          {funded ? 'Done' : 'Add'}
        </Button>
      </Stack>
      <LinearProgress variant="determinate" color="secondary" value={pct} sx={{ mt: 1.5, bgcolor: '#F3E8D6' }} />
      <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.75 }}>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>
          {fmt(goal.saved)} · {Math.round(pct)}%
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {funded ? 'Fully funded' : `${fmt(perMonth)}/mo to stay on track`}
        </Typography>
      </Stack>
      {detailed && !funded && pct < 100 && (
        <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
          {goal.target - goal.saved > 0 && `${fmt(goal.target - goal.saved)} to go.`} Moving money right after payday makes this automatic.
        </Typography>
      )}
    </Box>
  )
}

function EmptyGoals({ onCreate }: { onCreate: () => void }) {
  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <Typography sx={{ fontSize: 36 }} aria-hidden>
        🎯
      </Typography>
      <Typography variant="h5" component="p" sx={{ mt: 1 }}>
        Save with a goal
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
        A named goal with a date is easier to stick to than saving “in general”.
      </Typography>
      <Button variant="contained" onClick={onCreate}>
        Create a goal
      </Button>
    </Box>
  )
}

function ExpenseList({ expenses, onLog, onDelete }: { expenses: Expense[]; onLog: () => void; onDelete?: (id: string) => void }) {
  if (expenses.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
          Nothing logged this month. Log one thing you bought today to see your plan update.
        </Typography>
        <Button variant="outlined" startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />} onClick={onLog}>
          Log expense
        </Button>
      </Box>
    )
  }
  return (
    <Stack divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />}>
      {expenses.map((e) => (
        <Stack key={e.id} direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1.25 }}>
          <BucketDot bucket={e.bucket} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {e.note}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {BUCKET_INFO[e.bucket].label} · {new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Typography>
          </Box>
          <Typography variant="subtitle2" sx={{ fontVariantNumeric: 'tabular-nums', color: e.bucket === 'savings' ? 'primary.main' : 'text.primary' }}>
            {e.bucket === 'savings' ? '+' : '−'}
            {fmt(e.amount)}
          </Typography>
          {onDelete && (
            <IconButton size="small" onClick={() => onDelete(e.id)} aria-label={`Delete ${e.note}`} sx={{ color: 'text.secondary' }}>
              <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Stack>
      ))}
    </Stack>
  )
}
