import { useState, type ReactNode } from 'react'
import {
  Alert,
  Box,
  ButtonBase,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import SpaRoundedIcon from '@mui/icons-material/SpaRounded'
import {
  BUCKET_INFO,
  BUCKET_KEYS,
  RECOMMENDED_SPLIT,
  addMonths,
  fmt,
  monthLabel,
  monthOptions,
  monthlyNeeded,
  monthsUntil,
  type BucketKey,
  type Split,
} from './state'

// ---------------------------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------------------------

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '10px',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <SpaRoundedIcon sx={{ fontSize: 18 }} />
      </Box>
      {!compact && (
        <Typography variant="h5" component="span" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
          Budget Coach
        </Typography>
      )}
    </Stack>
  )
}

/** The "why this matters" note that turns each step into a mini lesson. */
export function TipCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ bgcolor: 'primary.light', borderRadius: '18px', p: { xs: 2, sm: 2.5 }, color: 'primary.dark' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
        <LightbulbOutlinedIcon sx={{ fontSize: 18 }} />
        <Typography variant="subtitle2" component="p" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      </Stack>
      <Typography variant="body2" component="div" sx={{ color: 'text.primary', '& p': { m: 0 }, '& p + p': { mt: 1 } }}>
        {children}
      </Typography>
    </Box>
  )
}

export function BucketDot({ bucket, size = 10 }: { bucket: BucketKey; size?: number }) {
  return <Box sx={{ width: size, height: size, borderRadius: '50%', bgcolor: `bucket.${bucket}`, flexShrink: 0 }} />
}

/** One bar split into the three bucket colours. */
export function SplitBar({ split, height = 12 }: { split: Split; height?: number }) {
  return (
    <Stack direction="row" spacing="3px" sx={{ height, width: '100%' }} aria-hidden>
      {BUCKET_KEYS.map((b) =>
        split[b] > 0 ? (
          <Box
            key={b}
            sx={{ flexGrow: split[b], bgcolor: `bucket.${b}`, borderRadius: 99, transition: 'flex-grow 200ms ease' }}
          />
        ) : null,
      )}
    </Stack>
  )
}

export function ProgressRing({
  value,
  size = 160,
  thickness = 4.5,
  color,
  children,
}: {
  value: number
  size?: number
  thickness?: number
  color: string
  children?: ReactNode
}) {
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={thickness}
        sx={{ color: '#ECEFE9', position: 'absolute' }}
      />
      <CircularProgress
        variant="determinate"
        value={Math.min(100, Math.max(0, value))}
        size={size}
        thickness={thickness}
        sx={{ color, position: 'absolute', '& .MuiCircularProgress-circle': { strokeLinecap: 'round' } }}
      />
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        {children}
      </Box>
    </Box>
  )
}

/** Dollar input: digits only, big and tabular when `large`. */
export function MoneyField({
  label,
  value,
  onChange,
  large = false,
  autoFocus = false,
  helperText,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  large?: boolean
  autoFocus?: boolean
  helperText?: string
}) {
  return (
    <TextField
      label={label}
      fullWidth
      autoFocus={autoFocus}
      value={value ? value.toLocaleString('en-US') : ''}
      placeholder="0"
      helperText={helperText}
      onChange={(e) => onChange(Number(e.target.value.replace(/[^\d]/g, '').slice(0, 7)) || 0)}
      slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">$</InputAdornment>,
          sx: large ? { fontSize: '2rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', '& input': { py: 2 } } : undefined,
        },
        htmlInput: { inputMode: 'numeric', 'aria-label': label },
      }}
    />
  )
}

// ---------------------------------------------------------------------------------------------
// Split editor (used in onboarding and "Edit plan")
// ---------------------------------------------------------------------------------------------

const sameSplit = (a: Split, b: Split) => BUCKET_KEYS.every((k) => a[k] === b[k])

export function SplitEditor({ income, split, onChange }: { income: number; split: Split; onChange: (s: Split) => void }) {
  const theme = useTheme()
  const [mode, setMode] = useState<'recommended' | 'custom'>(sameSplit(split, RECOMMENDED_SPLIT) ? 'recommended' : 'custom')

  const setNeeds = (needs: number) => {
    const wants = Math.min(split.wants, 100 - needs)
    onChange({ needs, wants, savings: 100 - needs - wants })
  }
  const setWants = (wants: number) => onChange({ ...split, wants, savings: 100 - split.needs - wants })

  return (
    <Stack spacing={2.5}>
      <ToggleButtonGroup
        exclusive
        fullWidth
        value={mode}
        onChange={(_, v) => {
          if (!v) return
          setMode(v)
          if (v === 'recommended') onChange(RECOMMENDED_SPLIT)
        }}
        aria-label="Split type"
      >
        <ToggleButton value="recommended">Recommended 50/30/20</ToggleButton>
        <ToggleButton value="custom">Adjust my own</ToggleButton>
      </ToggleButtonGroup>

      <SplitBar split={split} />

      <Stack spacing={mode === 'custom' ? 2.5 : 1.5}>
        {BUCKET_KEYS.map((b) => {
          const amount = Math.round((income * split[b]) / 100)
          return (
            <Box key={b}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <BucketDot bucket={b} size={12} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" component="p">
                    {BUCKET_INFO[b].label}{' '}
                    <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                      · {split[b]}%
                    </Typography>
                  </Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                    {BUCKET_INFO[b].examples}
                  </Typography>
                </Box>
                <Typography variant="h5" component="p" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(amount)}
                </Typography>
              </Stack>
              {mode === 'custom' && b !== 'savings' && (
                <Slider
                  value={split[b]}
                  min={0}
                  max={b === 'needs' ? 90 : 100 - split.needs}
                  onChange={(_, v) => (b === 'needs' ? setNeeds(v as number) : setWants(v as number))}
                  aria-label={`${BUCKET_INFO[b].label} percent`}
                  sx={{ color: theme.palette.bucket[b], mt: 0.5, ml: 0.25 }}
                />
              )}
            </Box>
          )
        })}
      </Stack>

      {split.savings < 10 && (
        <Alert severity="warning">
          Savings under 10% makes goals slow to reach. Try trimming wants before savings.
        </Alert>
      )}
    </Stack>
  )
}

// ---------------------------------------------------------------------------------------------
// Goal form (onboarding step 3 and "New goal")
// ---------------------------------------------------------------------------------------------

export type GoalDraft = { preset: string; name: string; emoji: string; target: number; targetMonth: string }

const round100 = (n: number) => Math.max(100, Math.round(n / 100) * 100)

export function goalPresets(needsMonthly: number) {
  return [
    { id: 'emergency', name: 'Emergency fund', emoji: '🛡️', target: round100(needsMonthly * 3), months: 12, note: '3 months of needs', recommended: true },
    { id: 'trip', name: 'A trip', emoji: '✈️', target: 1500, months: 8, note: 'Pay upfront, not later' },
    { id: 'tech', name: 'New laptop', emoji: '💻', target: 1200, months: 6, note: 'Skip the installments' },
    { id: 'custom', name: '', emoji: '🎯', target: 0, months: 12, note: 'Anything else' },
  ]
}

export function draftFromPreset(p: ReturnType<typeof goalPresets>[number]): GoalDraft {
  return { preset: p.id, name: p.name, emoji: p.emoji, target: p.target, targetMonth: addMonths(p.months) }
}

export const goalValid = (d: GoalDraft) => d.name.trim().length > 0 && d.target > 0

export function GoalForm({
  draft,
  onChange,
  needsMonthly,
  savingsBudget,
}: {
  draft: GoalDraft
  onChange: (d: GoalDraft) => void
  needsMonthly: number
  savingsBudget: number
}) {
  const presets = goalPresets(needsMonthly)
  const months = monthOptions(36)
  const perMonth = draft.target > 0 ? monthlyNeeded(draft.target, 0, draft.targetMonth) : 0
  const fits = perMonth <= savingsBudget
  // Like the best goal flows, suggest a date that fits the plan (about 3/4 of the savings budget).
  const recMonths = savingsBudget > 0 ? Math.min(36, Math.max(1, Math.ceil(draft.target / (savingsBudget * 0.75)))) : 12
  const recommended = addMonths(recMonths)

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
        {presets.map((p) => {
          const selected = draft.preset === p.id
          return (
            <ButtonBase
              key={p.id}
              onClick={() => onChange(draftFromPreset(p))}
              aria-pressed={selected}
              sx={{
                position: 'relative',
                display: 'block',
                textAlign: 'left',
                p: 2,
                borderRadius: '16px',
                border: 2,
                borderColor: selected ? 'primary.main' : 'divider',
                bgcolor: selected ? 'primary.light' : 'background.paper',
                transition: 'border-color 120ms, background-color 120ms',
                '&:hover': { borderColor: selected ? 'primary.main' : '#C9D1C5' },
              }}
            >
              <Typography sx={{ fontSize: 26, lineHeight: 1, mb: 1 }} aria-hidden>
                {p.emoji}
              </Typography>
              <Typography variant="subtitle2" component="p" sx={{ fontWeight: 700 }}>
                {p.id === 'custom' ? 'Something else' : p.name}
              </Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                {p.note}
              </Typography>
              {p.recommended && (
                <Chip
                  label="Start here"
                  size="small"
                  color="primary"
                  sx={{ position: 'absolute', top: 10, right: 10, height: 22, fontSize: 11 }}
                />
              )}
            </ButtonBase>
          )
        })}
      </Box>

      <TextField
        label="Goal name"
        fullWidth
        value={draft.name}
        placeholder="e.g. New bike"
        onChange={(e) => onChange({ ...draft, name: e.target.value })}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <MoneyField label="Target amount" value={draft.target} onChange={(target) => onChange({ ...draft, target })} />
        <TextField
          select
          label="Reach it by"
          value={draft.targetMonth}
          onChange={(e) => onChange({ ...draft, targetMonth: e.target.value })}
        >
          {months.map((m) => (
            <MenuItem key={m} value={m}>
              {monthLabel(m, true)}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {draft.target > 0 && (
        <Alert
          severity={fits ? 'success' : 'warning'}
          action={
            !fits || draft.targetMonth !== recommended ? (
              <Chip
                label={`Try ${monthLabel(recommended)}`}
                size="small"
                variant="outlined"
                onClick={() => onChange({ ...draft, targetMonth: recommended })}
                sx={{ alignSelf: 'center', bgcolor: 'background.paper' }}
              />
            ) : undefined
          }
        >
          <strong>
            Save {fmt(perMonth)} a month for {monthsUntil(draft.targetMonth)} months.
          </strong>{' '}
          {fits
            ? `That fits in your ${fmt(savingsBudget)} savings budget.`
            : `That's more than your ${fmt(savingsBudget)} savings budget. A later date makes it doable.`}
        </Alert>
      )}
    </Stack>
  )
}
