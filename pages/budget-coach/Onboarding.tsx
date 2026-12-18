import { useState, type ReactNode } from 'react'
import { Box, Button, Card, CardContent, Chip, Container, IconButton, LinearProgress, Stack, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded'
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded'
import {
  BucketDot,
  GoalForm,
  Logo,
  MoneyField,
  ProgressRing,
  SplitBar,
  SplitEditor,
  TipCard,
  draftFromPreset,
  goalPresets,
  goalValid,
  type GoalDraft,
} from './components'
import { BUCKET_INFO, BUCKET_KEYS, RECOMMENDED_SPLIT, fmt, monthLabel, monthlyNeeded, uid, type Split, type Store } from './state'

type Step = 'welcome' | 'income' | 'split' | 'goal' | 'done'
const FLOW: Step[] = ['income', 'split', 'goal']

const INCOME_PRESETS = [2500, 3500, 5000]

export default function Onboarding({ store }: { store: Store }) {
  const [step, setStep] = useState<Step>('welcome')
  const [income, setIncome] = useState(0)
  const [split, setSplit] = useState<Split>(RECOMMENDED_SPLIT)
  const [goal, setGoal] = useState<GoalDraft | null>(null)

  const needs = Math.round((income * split.needs) / 100)
  const savings = Math.round((income * split.savings) / 100)
  const draft = goal ?? draftFromPreset(goalPresets(needs)[0])

  const finish = (withGoal: boolean) => {
    store.finishOnboarding(
      income,
      split,
      withGoal && goalValid(draft)
        ? { id: uid(), name: draft.name.trim(), emoji: draft.emoji, target: draft.target, saved: 0, targetMonth: draft.targetMonth }
        : undefined,
    )
  }

  if (step === 'welcome') return <Welcome onStart={() => setStep('income')} onDemo={store.loadDemo} />

  if (step === 'done') {
    return (
      <Done
        income={income}
        split={split}
        goal={goal && goalValid(goal) ? goal : null}
        onBack={() => setStep('goal')}
        onFinish={() => finish(!!goal)}
      />
    )
  }

  const index = FLOW.indexOf(step)
  const back = () => setStep(index === 0 ? 'welcome' : FLOW[index - 1])

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Progress header: one question per screen, always visible progress (Lloyds, One, Buddy) */}
      <Box sx={{ position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.default' }}>
        <Container maxWidth="lg" sx={{ py: 1.5 }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <IconButton onClick={back} aria-label="Back" edge="start">
              <ArrowBackRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
            <Box sx={{ flexGrow: 1 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Step {index + 1} of {FLOW.length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <ScheduleRoundedIcon sx={{ fontSize: 12 }} /> about {FLOW.length - index} min left
                </Typography>
              </Stack>
              <LinearProgress variant="determinate" value={((index + 1) / FLOW.length) * 100} sx={{ height: 6 }} />
            </Box>
            {income > 0 && step !== 'income' && (
              <Chip label={`${fmt(income)}/mo`} size="small" variant="outlined" sx={{ display: { xs: 'none', sm: 'flex' } }} />
            )}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', pb: { xs: 0, md: 6 } }}>
        {step === 'income' && (
          <StepLayout
            title="What do you take home each month?"
            subtitle="A rough number is fine. You can change it any time."
            tip={
              <TipCard title="Use take-home pay">
                <p>Budget with what lands in your account after tax, not your salary.</p>
                <p>If it changes month to month, use a lower month. It's better to end up with extra than to come up short.</p>
              </TipCard>
            }
            primary={
              <Button size="large" variant="contained" fullWidth disabled={income <= 0} onClick={() => setStep('split')}>
                Continue
              </Button>
            }
          >
            <Stack spacing={2}>
              <MoneyField label="Monthly take-home pay" value={income} onChange={setIncome} large autoFocus />
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                {INCOME_PRESETS.map((p) => (
                  <Chip
                    key={p}
                    label={fmt(p)}
                    onClick={() => setIncome(p)}
                    color={income === p ? 'primary' : 'default'}
                    variant={income === p ? 'filled' : 'outlined'}
                  />
                ))}
              </Stack>
            </Stack>
          </StepLayout>
        )}

        {step === 'split' && (
          <StepLayout
            title="Here's a simple way to split it"
            subtitle={`Every dollar of your ${fmt(income)} gets a job. Start with the recommended split or adjust it.`}
            tip={
              <TipCard title="The 50/30/20 rule">
                <p>
                  <strong>50% needs</strong> keeps the essentials covered. <strong>30% wants</strong> keeps it livable.{' '}
                  <strong>20% savings</strong> builds a cushion.
                </p>
                <p>Rent is high where you live? Take the extra from wants first, not savings.</p>
              </TipCard>
            }
            primary={
              <Button size="large" variant="contained" fullWidth onClick={() => setStep('goal')}>
                Use this split
              </Button>
            }
          >
            <SplitEditor income={income} split={split} onChange={setSplit} />
          </StepLayout>
        )}

        {step === 'goal' && (
          <StepLayout
            title="What are you saving for first?"
            subtitle={`You have ${fmt(savings)} a month for savings. Pick one goal to start with.`}
            tip={
              <TipCard title="Why an emergency fund first">
                <p>
                  Three months of needs ({fmt(needs * 3)} for you) covers surprises like a car repair or a gap
                  between jobs, so they don't end up on a credit card.
                </p>
                <p>Big number? Your first milestone is just $500.</p>
              </TipCard>
            }
            primary={
              <Button size="large" variant="contained" fullWidth disabled={!goalValid(draft)} onClick={() => { setGoal(draft); setStep('done') }}>
                Set goal
              </Button>
            }
            secondary={
              <Button size="large" fullWidth onClick={() => { setGoal(null); setStep('done') }}>
                Skip for now
              </Button>
            }
          >
            <GoalForm draft={draft} onChange={setGoal} needsMonthly={needs} savingsBudget={savings} />
          </StepLayout>
        )}
      </Container>
    </Box>
  )
}

// ---------------------------------------------------------------------------------------------

function StepLayout({
  title,
  subtitle,
  tip,
  primary,
  secondary,
  children,
}: {
  title: string
  subtitle: string
  tip: ReactNode
  primary: ReactNode
  secondary?: ReactNode
  children: ReactNode
}) {
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 360px' },
        columnGap: 8,
        alignItems: 'start',
        pt: { xs: 2, md: 6 },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: { xs: 'calc(100vh - 90px)', md: 0 }, maxWidth: 600 }}>
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1, mb: 3.5 }}>
          {subtitle}
        </Typography>
        {children}
        <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 3 }}>{tip}</Box>
        {/* Sticky action bar on phones, inline on desktop */}
        <Box
          sx={{
            mt: 'auto',
            pt: 3,
            pb: { xs: 2, md: 0 },
            position: { xs: 'sticky', md: 'static' },
            bottom: 0,
            bgcolor: 'background.default',
            boxShadow: { xs: '0 -12px 16px -12px rgba(20,35,28,0.12)', md: 'none' },
            mx: { xs: -2, sm: -3, md: 0 },
            px: { xs: 2, sm: 3, md: 0 },
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row-reverse' }} spacing={1} sx={{ maxWidth: { md: 420 } }}>
            {primary}
            {secondary}
          </Stack>
        </Box>
      </Box>
      <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 96 }}>{tip}</Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------------------------

function Welcome({ onStart, onDemo }: { onStart: () => void; onDemo: () => void }) {
  const promises = [
    { icon: <ScheduleRoundedIcon sx={{ fontSize: 18 }} />, text: 'About 2 minutes, no sign-up' },
    { icon: <MenuBookRoundedIcon sx={{ fontSize: 18 }} />, text: 'Learn the basics as you build' },
    { icon: <VerifiedUserRoundedIcon sx={{ fontSize: 18 }} />, text: 'No bank linking. Stays in this browser' },
  ]
  return (
    <Container maxWidth="lg" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', py: { xs: 2, md: 3 } }}>
      <Logo />
      <Box
        sx={{
          flexGrow: 1,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' },
          gap: { xs: 5, md: 8 },
          alignItems: 'center',
          py: { xs: 4, md: 6 },
        }}
      >
        <Box sx={{ maxWidth: 560 }}>
          <Chip label="Budgeting for beginners" color="primary" variant="outlined" size="small" sx={{ mb: 2, bgcolor: 'primary.light', border: 0 }} />
          <Typography variant="h1">Build your first budget in two minutes.</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mt: 2, fontSize: '1.1rem' }}>
            Answer three quick questions and you'll have a working plan and a savings goal. Each step explains
            the idea behind it.
          </Typography>
          <Stack spacing={1.25} sx={{ mt: 3 }}>
            {promises.map((p) => (
              <Stack key={p.text} direction="row" spacing={1.5} sx={{ alignItems: 'center', color: 'primary.dark' }}>
                {p.icon}
                <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {p.text}
                </Typography>
              </Stack>
            ))}
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button size="large" variant="contained" onClick={onStart}>
              Get started
            </Button>
            <Button size="large" onClick={onDemo}>
              Explore with sample numbers
            </Button>
          </Stack>
        </Box>
        <PlanPreview />
      </Box>
    </Container>
  )
}

/** A static preview of the dashboard, built from the same components, so people see the payoff. */
function PlanPreview() {
  const theme = useTheme()
  return (
    <Card sx={{ maxWidth: 440, width: '100%', justifySelf: 'center', boxShadow: '0 24px 60px -24px rgba(20,35,28,0.25)', border: 0 }}>
      <CardContent>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          Left to spend this month
        </Typography>
        <Stack direction="row" spacing={3} sx={{ alignItems: 'center', mt: 1 }}>
          <ProgressRing value={38} size={116} color={theme.palette.primary.main}>
            <Typography variant="h4" component="p">
              $1,284
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              of $3,360
            </Typography>
          </ProgressRing>
          <Stack spacing={1.25} sx={{ flexGrow: 1 }}>
            {BUCKET_KEYS.map((b, i) => (
              <Box key={b}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                  <BucketDot bucket={b} />
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>
                    {BUCKET_INFO[b].label}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={[72, 41, 60][i]}
                  sx={{ height: 6, '& .MuiLinearProgress-bar': { bgcolor: theme.palette.bucket[b] } }}
                />
              </Box>
            ))}
          </Stack>
        </Stack>
        <Box sx={{ mt: 3, p: 1.75, borderRadius: '14px', bgcolor: 'secondary.light', display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Typography sx={{ fontSize: 24 }} aria-hidden>
            🛡️
          </Typography>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle2">Emergency fund</Typography>
            <LinearProgress variant="determinate" value={23} color="secondary" sx={{ height: 6, mt: 0.75, bgcolor: '#F6E2C2' }} />
          </Box>
          <Typography variant="subtitle2">23%</Typography>
        </Box>
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------------------------

function Done({
  income,
  split,
  goal,
  onBack,
  onFinish,
}: {
  income: number
  split: Split
  goal: GoalDraft | null
  onBack: () => void
  onFinish: () => void
}) {
  const next = [
    { icon: <ReceiptLongRoundedIcon sx={{ fontSize: 18 }} />, text: 'Log one expense to see your plan update' },
    { icon: <MenuBookRoundedIcon sx={{ fontSize: 18 }} />, text: 'Read a 2-minute lesson on needs vs. wants' },
    { icon: goal ? <SavingsRoundedIcon sx={{ fontSize: 18 }} /> : <TrackChangesRoundedIcon sx={{ fontSize: 18 }} />, text: goal ? `Put your first dollars toward ${goal.name}` : 'Set your first savings goal' },
  ]
  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', py: { xs: 2, md: 6 } }}>
      <IconButton onClick={onBack} aria-label="Back" sx={{ alignSelf: 'flex-start', ml: -1 }}>
        <ArrowBackRoundedIcon sx={{ fontSize: 20 }} />
      </IconButton>
      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Box sx={{ color: 'primary.main', display: 'inline-flex' }}>
          <CheckCircleRoundedIcon sx={{ fontSize: 56 }} />
        </Box>
        <Typography variant="h2" component="h1" sx={{ mt: 1.5 }}>
          Your plan is ready
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1 }}>
          You just made a budget. Here's what you decided.
        </Typography>
      </Box>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              Monthly take-home
            </Typography>
            <Typography variant="h4" component="p">
              {fmt(income)}
            </Typography>
          </Stack>
          <SplitBar split={split} />
          <Stack spacing={1.25} sx={{ mt: 2 }}>
            {BUCKET_KEYS.map((b) => (
              <Stack key={b} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <BucketDot bucket={b} />
                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                  {BUCKET_INFO[b].label} · {split[b]}%
                </Typography>
                <Typography variant="subtitle2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {fmt((income * split[b]) / 100)}
                </Typography>
              </Stack>
            ))}
          </Stack>
          {goal && (
            <Box sx={{ mt: 2.5, pt: 2.5, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: 26 }} aria-hidden>
                {goal.emoji}
              </Typography>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle2">{goal.name}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {fmt(goal.target)} by {monthLabel(goal.targetMonth, true)}
                </Typography>
              </Box>
              <Typography variant="subtitle2">{fmt(monthlyNeeded(goal.target, 0, goal.targetMonth))}/mo</Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Typography variant="overline" sx={{ color: 'text.secondary', mt: 4, mb: 1 }}>
        Your first week
      </Typography>
      <Stack spacing={1}>
        {next.map((n) => (
          <Stack key={n.text} direction="row" spacing={1.5} sx={{ alignItems: 'center', color: 'primary.dark' }}>
            {n.icon}
            <Typography variant="body2" sx={{ color: 'text.primary' }}>
              {n.text}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Box sx={{ mt: 'auto', pt: 4 }}>
        <Button size="large" variant="contained" fullWidth onClick={onFinish}>
          Open my dashboard
        </Button>
      </Box>
    </Container>
  )
}
