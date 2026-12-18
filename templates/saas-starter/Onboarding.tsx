import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { TEMPLATES, blankItem } from './data.ts'
import type { Item } from './data.ts'

// First run: three short questions that end with a working __ITEM__, never an empty screen.
// Always offer "Skip setup". Design this AFTER the editor, list and activity screens exist.
type Props = { onFinish: (item: Item) => void; onSkip: () => void }

const QUESTIONS = ['What do you want to make?', 'What should we call it?', 'Ready to go']

export default function Onboarding({ onFinish, onSkip }: Props) {
  const [step, setStep] = useState(0)
  const [template, setTemplate] = useState(TEMPLATES[0].id)
  const [name, setName] = useState('')
  const chosen = TEMPLATES.find((t) => t.id === template)!

  const finish = () => onFinish({ ...blankItem, ...chosen.item, name: name.trim() || chosen.title })

  return (
    <Box component="main" sx={{ height: '100%', overflowY: 'auto', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 560, mx: 'auto', px: 2, py: { xs: 3, sm: 6 } }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" component="div">
            __PRODUCT__
          </Typography>
          <Button color="inherit" onClick={onSkip}>
            Skip setup
          </Button>
        </Stack>
        <LinearProgress variant="determinate" value={((step + 1) / QUESTIONS.length) * 100} aria-label={`Step ${step + 1} of ${QUESTIONS.length}`} sx={{ height: 6, borderRadius: 9, mb: 3 }} />
        <Typography variant="overline" color="text.secondary">
          Step {step + 1} of {QUESTIONS.length}
        </Typography>
        <Typography variant="h1" sx={{ mb: 3 }}>
          {QUESTIONS[step]}
        </Typography>

        {step === 0 && (
          <Box role="radiogroup" aria-label="Templates" sx={{ display: 'grid', gap: 1.5 }}>
            {TEMPLATES.map((t) => (
              <Paper
                key={t.id}
                variant="outlined"
                component={ButtonBase}
                role="radio"
                aria-checked={template === t.id}
                onClick={() => setTemplate(t.id)}
                sx={{ display: 'block', textAlign: 'left', p: 2, borderRadius: 3, borderColor: template === t.id ? 'primary.main' : undefined, bgcolor: template === t.id ? 'primary.light' : undefined }}
              >
                <Typography variant="subtitle1" component="span" sx={{ display: 'block' }}>
                  {t.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" component="span" sx={{ display: 'block' }}>
                  {t.summary}
                </Typography>
              </Paper>
            ))}
          </Box>
        )}
        {step === 1 && <TextField fullWidth autoFocus label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder={chosen.title} />}
        {step === 2 && <Typography color="text.secondary">Your {chosen.title.toLowerCase()} is set up. You can change everything later.</Typography>}

        <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 4 }}>
          <Button color="inherit" onClick={() => setStep(step - 1)} sx={{ visibility: step ? 'visible' : 'hidden' }}>
            Back
          </Button>
          {step < QUESTIONS.length - 1 ? (
            <Button variant="contained" onClick={() => setStep(step + 1)}>
              Continue
            </Button>
          ) : (
            <Button variant="contained" onClick={finish}>
              Open my __ITEM__
            </Button>
          )}
        </Stack>
      </Box>
    </Box>
  )
}
