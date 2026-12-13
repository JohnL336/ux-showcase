import { useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import { AVATAR_COLORS, COLOR_NAMES, TONES, draftInstructions } from './data.ts'
import type { Agent, Tone } from './data.ts'
import { AgentAvatar, Section } from './parts.tsx'

type Props = { agent: Agent; update: (patch: Partial<Agent>) => void }

const MODELS: { value: Agent['model']; label: string; hint: string }[] = [
  { value: 'balanced', label: 'Balanced', hint: 'Recommended for most agents' },
  { value: 'fast', label: 'Faster', hint: 'Quick, short answers' },
  { value: 'smart', label: 'Smarter', hint: 'Harder questions, a bit slower' },
]

export default function PersonaTab({ agent, update }: Props) {
  const [drafting, setDrafting] = useState(false)
  const [starter, setStarter] = useState('')

  const writeForMe = () => {
    setDrafting(true)
    window.setTimeout(() => {
      update({ instructions: draftInstructions(agent) })
      setDrafting(false)
    }, 1100)
  }

  const addStarter = () => {
    const text = starter.trim()
    if (!text || agent.starters.includes(text) || agent.starters.length >= 4) return
    update({ starters: [...agent.starters, text] })
    setStarter('')
  }

  return (
    <Stack sx={{ gap: 4 }}>
      <Section title="Name and look" hint="This is what people see at the top of the chat.">
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'center' } }}>
          <AgentAvatar name={agent.name} color={agent.color} size={56} />
          <TextField
            label="Agent name"
            placeholder="Like “Support Assistant”"
            value={agent.name}
            onChange={(e) => update({ name: e.target.value })}
            sx={{ flex: 1 }}
          />
          <Stack direction="row" sx={{ gap: 0.75 }} role="radiogroup" aria-label="Avatar colour">
            {AVATAR_COLORS.map((c) => (
              <ButtonBase
                key={c}
                role="radio"
                aria-checked={agent.color === c}
                aria-label={COLOR_NAMES[c] ?? c}
                onClick={() => update({ color: c })}
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  bgcolor: c,
                  color: '#fff',
                  outline: agent.color === c ? '2px solid' : 'none',
                  outlineColor: 'text.primary',
                  outlineOffset: 2,
                }}
              >
                {agent.color === c && <CheckRounded sx={{ fontSize: 16 }} />}
              </ButtonBase>
            ))}
          </Stack>
        </Stack>
      </Section>

      <Section title="What is it for?" hint="One sentence is enough. It also shows under the name in the chat.">
        <TextField
          fullWidth
          multiline
          minRows={2}
          placeholder="Like “Answers customer questions about orders, returns and delivery times.”"
          value={agent.description}
          onChange={(e) => update({ description: e.target.value })}
        />
      </Section>

      <Section
        title="Instructions"
        hint="How it should behave and what it should avoid. Not sure? Let us write a first draft."
        action={
          <Button
            size="small"
            variant="outlined"
            onClick={writeForMe}
            disabled={drafting}
            startIcon={drafting ? <CircularProgress size={14} /> : <AutoAwesome fontSize="small" />}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            {drafting ? 'Writing…' : agent.instructions ? 'Rewrite for me' : 'Write it for me'}
          </Button>
        }
      >
        <TextField
          fullWidth
          multiline
          minRows={6}
          maxRows={16}
          placeholder={'What should it do? How should it talk? What should it never do?\n\nFor example: “Only answer questions about our shop. If you don’t know, say so and give our phone number.”'}
          value={agent.instructions}
          onChange={(e) => update({ instructions: e.target.value })}
          slotProps={{ htmlInput: { 'aria-label': 'Instructions' } }}
        />
      </Section>

      <Section title="Tone" hint="Pick up to three. Try a few and watch the preview change.">
        <ToggleButtonGroup
          value={agent.tones}
          onChange={(_, value: Tone[]) => value.length <= 3 && update({ tones: value })}
          aria-label="Tone"
          sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButtonGroup-grouped': { borderRadius: '8px !important', border: '1px solid', borderColor: 'divider', m: 0 } }}
        >
          {TONES.map((t) => (
            <ToggleButton key={t} value={t} size="small" sx={{ px: 2 }}>
              {t}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Section>

      <Section title="Conversation starters" hint="Suggested questions people can tap to begin. Up to four.">
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: agent.starters.length ? 1.5 : 0 }}>
          {agent.starters.map((s) => (
            <Chip key={s} label={s} variant="outlined" onDelete={() => update({ starters: agent.starters.filter((x) => x !== s) })} />
          ))}
        </Stack>
        {agent.starters.length < 4 && (
          <Stack direction="row" sx={{ gap: 1 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Add a question, like “What are your opening hours?”"
              value={starter}
              onChange={(e) => setStarter(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addStarter()}
              slotProps={{ htmlInput: { 'aria-label': 'New conversation starter' } }}
            />
            <Button variant="outlined" onClick={addStarter} disabled={!starter.trim()}>
              Add
            </Button>
          </Stack>
        )}
      </Section>

      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreRounded />}>
          <Box>
            <Typography variant="subtitle1">Advanced</Typography>
            <Typography variant="body2" color="text.secondary">
              Optional. The defaults work well for most agents.
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Speed and quality
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            value={agent.model}
            onChange={(_, v) => v && update({ model: v })}
            aria-label="Speed and quality"
            sx={{ flexDirection: { xs: 'column', sm: 'row' } }}
          >
            {MODELS.map((m) => (
              <ToggleButton key={m.value} value={m.value} sx={{ flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', py: 1.25 }}>
                <span>{m.label}</span>
                <Typography variant="caption" sx={{ fontWeight: 400 }}>
                  {m.hint}
                </Typography>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </AccordionDetails>
      </Accordion>
    </Stack>
  )
}
