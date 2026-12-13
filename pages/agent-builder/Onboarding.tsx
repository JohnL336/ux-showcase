import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import { AVATAR_COLORS, COLOR_NAMES, TEMPLATES, blankAgent, draftInstructions } from './data.ts'
import type { Agent, Source, Tone } from './data.ts'
import Preview from './Preview.tsx'

export type UseCase = 'support' | 'booking' | 'products' | 'team'

export type Answers = {
  useCase: UseCase
  business: string
  website: string
  file: boolean
  name: string
  color: string
  tones: Tone[]
}

export const initialAnswers: Answers = { useCase: 'support', business: '', website: '', file: false, name: '', color: AVATAR_COLORS[0], tones: ['Friendly'] }

const USE_CASES: { value: UseCase; title: string; hint: string; icon: ReactNode; template: string }[] = [
  { value: 'support', title: 'Answer customer questions', hint: 'Orders, opening hours, prices, policies', icon: <SupportAgentOutlined />, template: 't1' },
  { value: 'booking', title: 'Help people book', hint: 'Explain times, prices and how to book', icon: <EventAvailableOutlined />, template: 't2' },
  { value: 'products', title: 'Recommend products', hint: 'Ask a few questions, suggest the right thing', icon: <ShoppingBagOutlined />, template: 't3' },
  { value: 'team', title: 'Answer team questions', hint: 'Shifts, policies and how-tos for staff', icon: <GroupsOutlined />, template: 't4' },
]

const TONE_CHOICES: Tone[] = ['Friendly', 'Professional', 'Concise', 'Playful', 'Empathetic']

const defaultName = (a: Answers) => {
  const kind = { support: 'Helper', booking: 'Booking Helper', products: 'Product Finder', team: 'Team Handbook' }[a.useCase]
  return a.business.trim() ? `${a.business.trim()} ${kind}` : TEMPLATES.find((t) => t.id === USE_CASES.find((u) => u.value === a.useCase)?.template)?.agent.name ?? 'My agent'
}

// Turns the onboarding answers into a full agent, the same shape the builder edits.
export function buildAgent(a: Answers): Agent {
  const template = TEMPLATES.find((t) => t.id === USE_CASES.find((u) => u.value === a.useCase)?.template)
  const business = a.business.trim()
  const sources: Source[] = []
  const site = a.website.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
  if (site) sources.push({ id: 'ob-site', kind: 'website', name: site, detail: '12 pages', status: 'ready' })
  if (a.file) sources.push({ id: 'ob-file', kind: 'file', name: 'FAQ and prices.pdf', detail: '3 pages', status: 'ready' })
  const agent: Agent = {
    ...blankAgent,
    ...template?.agent,
    name: a.name.trim() || defaultName(a),
    color: a.color,
    tones: a.tones,
    description: `${template?.agent.description ?? ''}${business ? ` For ${business}.` : ''}`,
    sources,
  }
  return { ...agent, instructions: draftInstructions(agent) }
}

type Props = {
  onFinish: (agent: Agent, next: 'builder' | 'list') => void
  onSkip: () => void
  /** Storybook: open on a given step with given answers. */
  startStep?: number
  startAnswers?: Answers
}

const STEP_TITLES = ['What should your agent help with?', 'What should it read?', 'Make it yours']

export default function Onboarding({ onFinish, onSkip, startStep = 0, startAnswers = initialAnswers }: Props) {
  const [step, setStep] = useState(startStep) // 0–2 questions, 3 building, 4 ready
  const [answers, setAnswers] = useState<Answers>(startAnswers)
  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }))
  const agent = buildAgent(answers)

  return (
    <Box component="main" sx={{ minHeight: '100%', height: '100%', overflowY: 'auto', bgcolor: 'background.default', display: 'flex', alignItems: { md: 'center' }, justifyContent: 'center', p: { xs: 0, md: 4 } }}>
      <Paper
        variant="outlined"
        sx={{
          width: '100%',
          maxWidth: 1080,
          minHeight: { md: 600 },
          display: 'flex',
          borderRadius: { xs: 0, md: 4 },
          border: { xs: 'none', md: '1px solid' },
          borderColor: { md: 'divider' },
          overflow: 'hidden',
        }}
      >
        <Stack sx={{ flex: 1, minWidth: 0, p: { xs: 3, sm: 5 }, gap: 3 }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 28, height: 28, borderRadius: 2, bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center' }}>
                <AutoAwesome sx={{ fontSize: 16 }} />
              </Box>
              <Typography variant="h4" component="div">
                Helpmate
              </Typography>
            </Stack>
            {step < 3 && (
              <Button color="inherit" size="small" onClick={onSkip} sx={{ color: 'text.secondary' }}>
                Skip setup
              </Button>
            )}
          </Stack>

          <Box sx={{ flex: 1 }}>
            {step < 3 && (
              <>
                <Typography variant="overline" color="primary">
                  Step {step + 1} of 3
                </Typography>
                <Typography variant="h1" component="h1" sx={{ mb: 3 }}>
                  {STEP_TITLES[step]}
                </Typography>
              </>
            )}
            {step === 0 && <UseCaseStep answers={answers} set={set} />}
            {step === 1 && <SourcesStep answers={answers} set={set} />}
            {step === 2 && <PersonaliseStep answers={answers} set={set} placeholder={defaultName(answers)} />}
            {step === 3 && <BuildingStep answers={answers} onDone={() => setStep(4)} />}
            {step === 4 && <ReadyStep agent={agent} onFinish={onFinish} />}
          </Box>

          {step < 3 && (
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
              <Stack direction="row" sx={{ gap: 0.75, flex: 1 }} aria-hidden>
                {[0, 1, 2].map((i) => (
                  <Box key={i} sx={{ width: 28, height: 4, borderRadius: 2, bgcolor: i <= step ? 'primary.main' : '#E6E5EC' }} />
                ))}
              </Stack>
              {step > 0 && (
                <Button color="inherit" startIcon={<ArrowBackRounded />} onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              )}
              <Button variant="contained" size="large" endIcon={<ArrowForwardRounded />} onClick={() => setStep(step + 1)}>
                {step === 2 ? 'Create my agent' : 'Continue'}
              </Button>
            </Stack>
          )}
        </Stack>

        {/* The sample chat on the right is the real preview: it changes with every answer. */}
        <Box
          sx={{
            width: 420,
            flexShrink: 0,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            borderLeft: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <Box sx={{ flex: 1, minHeight: 560 }}>
            <Preview agent={agent} />
          </Box>
        </Box>
      </Paper>
    </Box>
  )
}

type StepProps = { answers: Answers; set: (patch: Partial<Answers>) => void }

export function UseCaseStep({ answers, set }: StepProps) {
  return (
    <Stack sx={{ gap: 3 }}>
      <Box role="radiogroup" aria-label="What should your agent help with" sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {USE_CASES.map((u) => {
          const selected = answers.useCase === u.value
          return (
            <ButtonBase
              key={u.value}
              role="radio"
              aria-checked={selected}
              onClick={() => set({ useCase: u.value, name: '' })}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
                gap: 1.5,
                p: 2,
                textAlign: 'left',
                borderRadius: 3,
                border: '1.5px solid',
                borderColor: selected ? 'primary.main' : 'divider',
                bgcolor: selected ? 'primary.light' : 'background.paper',
              }}
            >
              <Box sx={{ color: selected ? 'primary.main' : 'text.secondary', display: 'flex', mt: 0.25 }}>{u.icon}</Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" component="span" sx={{ display: 'block' }}>
                  {u.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
                  {u.hint}
                </Typography>
              </Box>
              {selected && <CheckCircleRounded color="primary" fontSize="small" />}
            </ButtonBase>
          )
        })}
      </Box>
      <TextField
        label="Your business name"
        placeholder="Like “Northside Bakery”"
        helperText="Optional. We use it to name your agent."
        value={answers.business}
        onChange={(e) => set({ business: e.target.value })}
        sx={{ maxWidth: 420 }}
      />
    </Stack>
  )
}

export function SourcesStep({ answers, set }: StepProps) {
  return (
    <Stack sx={{ gap: 3, maxWidth: 520 }}>
      <Typography color="text.secondary" sx={{ mt: -2 }}>
        Your agent answers from your own information, so it doesn't make things up. Add one now, and more later.
      </Typography>
      <TextField
        label="Your website"
        placeholder="northsidebakery.com"
        value={answers.website}
        onChange={(e) => set({ website: e.target.value })}
        helperText="We read the pages for you. Nothing changes on your site."
        slotProps={{ input: { startAdornment: <InputAdornment position="start">https://</InputAdornment> } }}
      />
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2, color: 'text.secondary' }}>
        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
        <Typography variant="caption">or</Typography>
        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
      </Stack>
      {answers.file ? (
        <Paper variant="outlined" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2.5 }}>
          <DescriptionOutlined color="action" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2">FAQ and prices.pdf</Typography>
            <Typography variant="caption" color="text.secondary">
              3 pages · Ready
            </Typography>
          </Box>
          <Button size="small" color="inherit" onClick={() => set({ file: false })}>
            Remove
          </Button>
        </Paper>
      ) : (
        <ButtonBase
          onClick={() => set({ file: true })}
          sx={{
            border: '1.5px dashed',
            borderColor: 'divider',
            borderRadius: 2.5,
            py: 2.5,
            gap: 1,
            color: 'text.secondary',
            '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.light' },
          }}
        >
          <CloudUploadOutlined fontSize="small" />
          <Typography variant="subtitle2" component="span">
            Upload a file (FAQ, menu, price list)
          </Typography>
        </ButtonBase>
      )}
      {!answers.website.trim() && !answers.file && (
        <Typography variant="caption" color="text.secondary">
          No problem if you have nothing yet. Press Continue and add it later on the Knowledge tab.
        </Typography>
      )}
    </Stack>
  )
}

export function PersonaliseStep({ answers, set, placeholder }: StepProps & { placeholder: string }) {
  return (
    <Stack sx={{ gap: 3, maxWidth: 520 }}>
      <TextField label="Agent name" placeholder={placeholder} helperText="Leave empty to use the suggestion." value={answers.name} onChange={(e) => set({ name: e.target.value })} />
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Colour
        </Typography>
        <Stack direction="row" sx={{ gap: 1 }} role="radiogroup" aria-label="Colour">
          {AVATAR_COLORS.map((c) => (
            <ButtonBase
              key={c}
              role="radio"
              aria-checked={answers.color === c}
              aria-label={COLOR_NAMES[c] ?? c}
              onClick={() => set({ color: c })}
              sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: c, color: '#fff', outline: answers.color === c ? '2px solid' : 'none', outlineColor: 'text.primary', outlineOffset: 2 }}
            >
              {answers.color === c && <CheckRounded sx={{ fontSize: 18 }} />}
            </ButtonBase>
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          How should it sound?
        </Typography>
        <ToggleButtonGroup
          value={answers.tones}
          onChange={(_, v: Tone[]) => v.length && v.length <= 2 && set({ tones: v })}
          aria-label="Tone"
          sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButtonGroup-grouped': { borderRadius: '8px !important', border: '1px solid', borderColor: 'divider', m: 0 } }}
        >
          {TONE_CHOICES.map((t) => (
            <ToggleButton key={t} value={t} size="small" sx={{ px: 2 }}>
              {t}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
          Pick one or two. Try a question in the preview to hear the difference.
        </Typography>
      </Box>
    </Stack>
  )
}

// A short "we're setting it up" moment, so people see what was done for them.
export function BuildingStep({ answers, onDone }: { answers: Answers; onDone: () => void }) {
  const tasks = [
    answers.website.trim() ? `Reading ${answers.website.trim().replace(/^https?:\/\//, '')}` : answers.file ? 'Reading your file' : 'Setting up your knowledge',
    'Writing instructions',
    'Adding starter questions',
  ]
  const [done, setDone] = useState(0)
  // Kept in a ref so a new onDone from the parent doesn't restart the timers.
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])
  useEffect(() => {
    if (done >= tasks.length) {
      const t = window.setTimeout(() => onDoneRef.current(), 500)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setDone((d) => d + 1), 700)
    return () => window.clearTimeout(t)
  }, [done, tasks.length])

  return (
    <Stack sx={{ gap: 3, pt: { md: 6 } }} aria-live="polite">
      <Typography variant="h1" component="h1">
        Building your agent…
      </Typography>
      <Stack sx={{ gap: 2 }}>
        {tasks.map((t, i) => (
          <Stack key={t} direction="row" sx={{ alignItems: 'center', gap: 1.5, color: i <= done ? 'text.primary' : 'text.disabled' }}>
            {i < done ? <CheckCircleRounded color="success" /> : i === done ? <CircularProgress size={22} /> : <Box sx={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid', borderColor: '#E6E5EC' }} />}
            <Typography variant="subtitle1">{t}</Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  )
}

export function ReadyStep({ agent, onFinish }: { agent: Agent; onFinish: (agent: Agent, next: 'builder' | 'list') => void }) {
  return (
    <Stack sx={{ gap: 2.5, pt: { md: 4 } }}>
      <CheckCircleRounded color="success" sx={{ fontSize: 44 }} />
      <Typography variant="h1" component="h1">
        {agent.name} is ready
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 460 }}>
        Try it in the chat. When you're happy, share it by link or put it on your website. It stays private until you publish.
      </Typography>
      <Box sx={{ display: { xs: 'block', md: 'none' }, height: 460, border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.default' }}>
        <Preview agent={agent} />
      </Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mt: 1 }}>
        <Button variant="contained" size="large" onClick={() => onFinish(agent, 'builder')}>
          Fine-tune and share
        </Button>
        <Button variant="outlined" size="large" onClick={() => onFinish(agent, 'list')}>
          Go to my agents
        </Button>
      </Stack>
    </Stack>
  )
}
