import { useState, type ReactNode } from 'react'
import {
  Box,
  Button,
  ButtonBase,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import { GoalForm, MoneyField, SplitEditor, TipCard, draftFromPreset, goalPresets, goalValid, type GoalDraft } from './components'
import { LESSONS, type LessonAction } from './lessons'
import {
  BUCKET_INFO,
  fmt,
  monthlyNeeded,
  planned,
  spent,
  uid,
  type AppState,
  type BucketKey,
  type Split,
  type Store,
} from './state'

function useFullScreen() {
  const theme = useTheme()
  return useMediaQuery(theme.breakpoints.down('sm'))
}

function Shell({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = 'sm',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  actions?: ReactNode
  maxWidth?: 'xs' | 'sm' | 'md'
}) {
  const fullScreen = useFullScreen()
  return (
    <Dialog open={open} onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth={maxWidth} aria-labelledby="dlg-title">
      <Stack direction="row" sx={{ alignItems: 'center', px: { xs: 2, sm: 3 }, pt: 2, pb: 1 }}>
        <Typography id="dlg-title" variant="h4" component="h2" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        <IconButton onClick={onClose} aria-label="Close" edge="end">
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Stack>
      <DialogContent sx={{ px: { xs: 2, sm: 3 }, pt: '8px !important' }}>{children}</DialogContent>
      {actions && <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 1 }}>{actions}</DialogActions>}
    </Dialog>
  )
}

// ---------------------------------------------------------------------------------------------

export function AddExpenseDialog({
  open,
  onClose,
  store,
  notify,
}: {
  open: boolean
  onClose: () => void
  store: Store
  notify: (msg: string) => void
}) {
  const [amount, setAmount] = useState(0)
  const [note, setNote] = useState('')
  const [bucket, setBucket] = useState<BucketKey>('needs')

  const save = () => {
    store.addExpense({ amount, bucket, note: note.trim() || BUCKET_INFO[bucket].label })
    const left = planned(store.state, bucket) - spent(store.state, bucket) - amount
    notify(
      left >= 0
        ? `Logged ${fmt(amount)} to ${BUCKET_INFO[bucket].label}. ${fmt(left)} left this month.`
        : `Logged ${fmt(amount)}. ${BUCKET_INFO[bucket].label} is ${fmt(-left)} over this month.`,
    )
    setAmount(0)
    setNote('')
    onClose()
  }

  return (
    <Shell
      open={open}
      onClose={onClose}
      title="Log an expense"
      actions={
        <Button variant="contained" size="large" fullWidth disabled={amount <= 0} onClick={save}>
          Save expense
        </Button>
      }
    >
      <Stack spacing={2.5}>
        <MoneyField label="Amount" value={amount} onChange={setAmount} large autoFocus />
        <TextField label="What was it?" placeholder="e.g. Groceries" value={note} onChange={(e) => setNote(e.target.value)} fullWidth />
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Is it a need or a want?
          </Typography>
          <ToggleButtonGroup exclusive fullWidth value={bucket} onChange={(_, v) => v && setBucket(v)} aria-label="Bucket">
            <ToggleButton value="needs">Need</ToggleButton>
            <ToggleButton value="wants">Want</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <TipCard title="Quick test">
          <p>{BUCKET_INFO[bucket].ask} If yes, it's probably a {bucket === 'needs' ? 'need' : 'want'}.</p>
        </TipCard>
      </Stack>
    </Shell>
  )
}

// ---------------------------------------------------------------------------------------------

export function AddToGoalDialog({
  goalId,
  onClose,
  store,
  notify,
}: {
  goalId: string | null
  onClose: () => void
  store: Store
  notify: (msg: string) => void
}) {
  const goal = store.state.goals.find((g) => g.id === goalId)
  const [amount, setAmount] = useState(0)
  const suggested = goal ? monthlyNeeded(goal.target, goal.saved, goal.targetMonth) : 0
  const quick = Array.from(new Set([suggested, 25, 50, 100].filter((n) => n > 0)))

  const save = () => {
    if (!goal) return
    store.addToGoal(goal.id, amount)
    const total = goal.saved + amount
    notify(total >= goal.target ? `🎉 ${goal.name} is fully funded!` : `Added ${fmt(amount)}. ${goal.name} is ${Math.round((total / goal.target) * 100)}% there.`)
    setAmount(0)
    onClose()
  }

  return (
    <Shell
      open={!!goal}
      onClose={onClose}
      title={goal ? `Add to ${goal.name}` : ''}
      maxWidth="xs"
      actions={
        <Button variant="contained" size="large" fullWidth disabled={amount <= 0} onClick={save}>
          Add {amount > 0 ? fmt(amount) : 'money'}
        </Button>
      }
    >
      {goal && (
        <Stack spacing={2.5}>
          <Box>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {fmt(goal.saved)} saved
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {fmt(goal.target)}
              </Typography>
            </Stack>
            <LinearProgress variant="determinate" color="secondary" value={Math.min(100, (goal.saved / goal.target) * 100)} />
          </Box>
          <MoneyField label="Amount" value={amount} onChange={setAmount} large autoFocus />
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {quick.map((q) => (
              <Chip
                key={q}
                label={q === suggested ? `${fmt(q)} · on track` : fmt(q)}
                onClick={() => setAmount(q)}
                color={amount === q ? 'primary' : 'default'}
                variant={amount === q ? 'filled' : 'outlined'}
              />
            ))}
          </Stack>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            This only records the transfer in your plan. It doesn't move any real money.
          </Typography>
        </Stack>
      )}
    </Shell>
  )
}

// ---------------------------------------------------------------------------------------------

/** Savings budget not already promised to existing goals. */
export function freeSavings(s: AppState) {
  const committed = s.goals.reduce((sum, g) => sum + (g.saved < g.target ? monthlyNeeded(g.target, g.saved, g.targetMonth) : 0), 0)
  return Math.max(0, planned(s, 'savings') - committed)
}

export function NewGoalDialog({
  open,
  onClose,
  store,
  notify,
}: {
  open: boolean
  onClose: () => void
  store: Store
  notify: (msg: string) => void
}) {
  const needs = planned(store.state, 'needs')
  const hasEmergency = store.state.goals.some((g) => /emergency/i.test(g.name))
  const initial = () => draftFromPreset(goalPresets(needs)[hasEmergency ? 1 : 0])
  const [draft, setDraft] = useState<GoalDraft>(initial)
  const available = freeSavings(store.state)

  const save = () => {
    store.addGoal({ id: uid(), name: draft.name.trim(), emoji: draft.emoji, target: draft.target, saved: 0, targetMonth: draft.targetMonth })
    notify(`Goal created: ${draft.name.trim()}`)
    setDraft(initial())
    onClose()
  }

  return (
    <Shell
      open={open}
      onClose={onClose}
      title="New savings goal"
      actions={
        <Button variant="contained" size="large" fullWidth disabled={!goalValid(draft)} onClick={save}>
          Create goal
        </Button>
      }
    >
      <Stack spacing={2}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {fmt(available)} of your {fmt(planned(store.state, 'savings'))} monthly savings isn't assigned to a goal yet.
        </Typography>
        <GoalForm draft={draft} onChange={setDraft} needsMonthly={needs} savingsBudget={available} />
      </Stack>
    </Shell>
  )
}

// ---------------------------------------------------------------------------------------------

export function EditPlanDialog({
  open,
  onClose,
  store,
  notify,
}: {
  open: boolean
  onClose: () => void
  store: Store
  notify: (msg: string) => void
}) {
  const [income, setIncome] = useState(store.state.income)
  const [split, setSplit] = useState<Split>(store.state.split)

  return (
    <Shell
      open={open}
      onClose={onClose}
      title="Edit your plan"
      actions={
        <Button
          variant="contained"
          size="large"
          fullWidth
          disabled={income <= 0}
          onClick={() => {
            store.setPlan(income, split)
            notify('Plan updated')
            onClose()
          }}
        >
          Save plan
        </Button>
      }
    >
      <Stack spacing={3}>
        <MoneyField label="Monthly take-home pay" value={income} onChange={setIncome} />
        <SplitEditor income={income} split={split} onChange={setSplit} />
      </Stack>
    </Shell>
  )
}

// ---------------------------------------------------------------------------------------------

export function LessonDialog({
  lessonId,
  onClose,
  store,
  onAction,
}: {
  lessonId: string | null
  onClose: () => void
  store: Store
  onAction: (a: LessonAction) => void
}) {
  const fullScreen = useFullScreen()
  const lesson = LESSONS.find((l) => l.id === lessonId)
  const [page, setPage] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)

  const close = () => {
    setPage(0)
    setPicked(null)
    onClose()
  }
  if (!lesson) return null

  const total = lesson.cards.length + 2 // cards + quiz + done
  const isQuiz = page === lesson.cards.length
  const isDone = page === lesson.cards.length + 1
  const card = lesson.cards[page]

  const next = () => {
    if (isQuiz) store.completeLesson(lesson.id)
    setPage(page + 1)
  }

  return (
    <Dialog open onClose={close} fullScreen={fullScreen} fullWidth maxWidth="sm" aria-label={lesson.title}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', px: { xs: 2, sm: 3 }, pt: 2 }}>
        <Stack direction="row" spacing={0.75} sx={{ flexGrow: 1 }}>
          {Array.from({ length: total }, (_, i) => (
            <Box key={i} sx={{ flex: 1, height: 5, borderRadius: 99, bgcolor: i <= page ? 'primary.main' : '#E5E9E3', transition: 'background-color 200ms' }} />
          ))}
        </Stack>
        <IconButton onClick={close} aria-label="Close lesson" edge="end">
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Stack>

      <DialogContent sx={{ px: { xs: 2.5, sm: 4 }, py: { xs: 3, sm: 4 }, minHeight: { sm: 360 }, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          {lesson.emoji} {lesson.title}
        </Typography>

        {card && (
          <>
            <Typography variant="h2" component="h2" sx={{ mt: 1 }}>
              {card.title}
            </Typography>
            <Typography variant="body1" sx={{ mt: 2, fontSize: '1.1rem', color: 'text.secondary' }}>
              {card.body}
            </Typography>
          </>
        )}

        {isQuiz && (
          <>
            <Typography variant="h3" component="h2" sx={{ mt: 1, mb: 2.5 }}>
              {lesson.quiz.question}
            </Typography>
            <Stack spacing={1.25}>
              {lesson.quiz.options.map((o, i) => {
                const answered = picked !== null
                const correct = i === lesson.quiz.answer
                const state = !answered ? 'idle' : correct ? 'right' : i === picked ? 'wrong' : 'idle'
                return (
                  <ButtonBase
                    key={o}
                    disabled={answered}
                    onClick={() => setPicked(i)}
                    sx={{
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      p: 2,
                      borderRadius: '14px',
                      border: 2,
                      borderColor: state === 'right' ? 'success.main' : state === 'wrong' ? 'error.main' : 'divider',
                      bgcolor: state === 'right' ? 'success.light' : state === 'wrong' ? '#FBE9E9' : 'background.paper',
                      '&:hover': { borderColor: answered ? undefined : 'primary.main' },
                    }}
                  >
                    <Typography variant="subtitle1">{o}</Typography>
                    {state === 'right' && <CheckCircleRoundedIcon sx={{ fontSize: 20 }} htmlColor="#1F9D6B" />}
                    {state === 'wrong' && <CancelRoundedIcon sx={{ fontSize: 20 }} htmlColor="#D14343" />}
                  </ButtonBase>
                )
              })}
            </Stack>
            {picked !== null && (
              <Box sx={{ mt: 2.5 }}>
                <TipCard title={picked === lesson.quiz.answer ? 'Nice, that’s right' : 'Not quite'}>
                  <p>{lesson.quiz.explain}</p>
                </TipCard>
              </Box>
            )}
          </>
        )}

        {isDone && (
          <Box sx={{ textAlign: 'center', my: 'auto', py: 2 }}>
            <Typography sx={{ fontSize: 56 }} aria-hidden>
              {lesson.emoji}
            </Typography>
            <Typography variant="h2" component="h2" sx={{ mt: 1 }}>
              Lesson complete
            </Typography>
            <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary' }}>
              The best way to make it stick is to try it now.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2.5, sm: 4 }, pb: { xs: 2.5, sm: 3 }, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' }, '& > :not(style) ~ :not(style)': { ml: 0 } }}>
        {isDone ? (
          <>
            <Button size="large" fullWidth onClick={close}>
              Done
            </Button>
            <Button
              size="large"
              variant="contained"
              fullWidth
              onClick={() => {
                close()
                onAction(lesson.tryIt.action)
              }}
            >
              {lesson.tryIt.label}
            </Button>
          </>
        ) : (
          <>
            {page > 0 && (
              <Button size="large" fullWidth onClick={() => setPage(page - 1)} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                Back
              </Button>
            )}
            <Button size="large" variant="contained" fullWidth disabled={isQuiz && picked === null} onClick={next}>
              {isQuiz ? 'Finish' : 'Next'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}
