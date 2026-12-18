import { useState } from 'react'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Radio from '@mui/material/Radio'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import MenuRounded from '@mui/icons-material/MenuRounded'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import { COLORS, COLOR_NAMES, mockSuggest } from './data.ts'
import type { Item } from './data.ts'
import { Section } from './parts.tsx'

// The core "make / edit" screen: sticky header + steps, the form, a sticky save footer.
// Build THIS screen first in every product: it is where the value is.
const STEPS = ['Basics', 'Details', 'Publish'] as const

type Props = {
  initial: Item
  onSave: (item: Item) => void
  onBack: () => void
  onOpenNav: () => void
  notify: (message: string) => void
}

export default function DetailPage({ initial, onSave, onBack, onOpenNav, notify }: Props) {
  const theme = useTheme()
  const medium = useMediaQuery(theme.breakpoints.up('md'))
  const [item, setItem] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [step, setStep] = useState(0)
  const [drafting, setDrafting] = useState(false)
  const dirty = JSON.stringify(item) !== JSON.stringify(saved)
  const set = (patch: Partial<Item>) => setItem((i) => ({ ...i, ...patch }))

  const save = (next = item) => {
    onSave(next)
    setSaved(next)
  }
  // Leaving never loses work: unsaved changes are saved on the way out.
  const back = () => {
    if (dirty) save()
    onBack()
  }
  const suggest = () => {
    setDrafting(true)
    setTimeout(() => {
      set({ description: mockSuggest(item) })
      setDrafting(false)
    }, 900)
  }
  const publish = () => {
    const next = { ...item, status: 'live' as const }
    setItem(next)
    save(next)
    notify(`${next.name || '__Item__'} is live`)
  }
  const stepDone = [Boolean(item.name.trim()), Boolean(item.description.trim()), item.status === 'live']

  return (
    <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Header and steps stay in view while the form scrolls. */}
      <Box sx={{ position: 'sticky', top: 0, zIndex: 3, bgcolor: 'background.paper' }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 3 }, height: 56, borderBottom: '1px solid', borderColor: 'divider' }}>
          {!medium && (
            <IconButton edge="start" aria-label="Open menu" onClick={onOpenNav}>
              <MenuRounded />
            </IconButton>
          )}
          <Breadcrumbs sx={{ flex: 1, minWidth: 0, '& ol': { flexWrap: 'nowrap' } }}>
            <Link underline="hover" color="text.secondary" component="button" onClick={back} variant="body2">
              __Items__
            </Link>
            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
              {item.name || 'Untitled __ITEM__'}
            </Typography>
          </Breadcrumbs>
          <Chip
            size="small"
            label={dirty ? 'Unsaved' : saved.status === 'live' ? 'Live' : 'Draft'}
            sx={{ bgcolor: dirty ? 'warning.light' : saved.status === 'live' ? 'success.light' : '#F0EFF4', color: dirty ? 'warning.main' : saved.status === 'live' ? 'success.main' : 'text.secondary' }}
          />
        </Stack>
        <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', px: { xs: 1, sm: 2 } }}>
          <Tabs value={step} onChange={(_, v) => setStep(v)} variant="scrollable" aria-label="Steps">
            {STEPS.map((label, i) => (
              <Tab
                key={label}
                label={label}
                iconPosition="start"
                icon={stepDone[i] ? <CheckCircleRounded fontSize="small" color="success" /> : <Box component="span" sx={{ width: 20, height: 20, borderRadius: '50%', border: '1.5px solid', fontSize: 11, display: 'grid', placeItems: 'center' }}>{i + 1}</Box>}
              />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box sx={{ flex: 1, width: '100%', maxWidth: 680, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3, display: 'grid', gap: 3.5, alignContent: 'start' }}>
        {step === 0 && (
          <>
            <Typography variant="h1">Name your __ITEM__</Typography>
            <Section title="Name" hint="What people will see.">
              <TextField fullWidth value={item.name} onChange={(e) => set({ name: e.target.value })} placeholder="For example: Spring launch" slotProps={{ htmlInput: { 'aria-label': 'Name' } }} />
            </Section>
            <Section title="Colour" hint="Helps tell your __ITEMS__ apart.">
              <Stack direction="row" role="radiogroup" aria-label="Colour" sx={{ gap: 0.5 }}>
                {COLORS.map((c) => (
                  <Radio
                    key={c}
                    checked={item.color === c}
                    onChange={() => set({ color: c })}
                    slotProps={{ input: { 'aria-label': COLOR_NAMES[c] ?? c } }}
                    icon={<Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: c }} />}
                    checkedIcon={<Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: c, outline: '2px solid', outlineColor: c, outlineOffset: 2 }} />}
                  />
                ))}
              </Stack>
            </Section>
          </>
        )}
        {step === 1 && (
          <>
            <Typography variant="h1">Describe it</Typography>
            <Section
              title="Description"
              hint="Not sure what to write? Let us draft it."
              action={
                <Button size="small" variant="outlined" startIcon={<AutoAwesome />} onClick={suggest} disabled={drafting}>
                  {drafting ? 'Writing…' : 'Write it for me'}
                </Button>
              }
            >
              <TextField fullWidth multiline minRows={5} value={item.description} onChange={(e) => set({ description: e.target.value })} placeholder="Give an example inside every empty field." slotProps={{ htmlInput: { 'aria-label': 'Description' } }} />
            </Section>
          </>
        )}
        {step === 2 && (
          <>
            <Typography variant="h1">Publish</Typography>
            <Typography color="text.secondary">Say what publishing does, who will see it, and that it can be undone.</Typography>
            <Box>
              <Button variant="contained" size="large" onClick={publish} disabled={item.status === 'live' && !dirty}>
                {item.status !== 'live' ? 'Publish __ITEM__' : dirty ? 'Publish changes' : 'Published'}
              </Button>
            </Box>
          </>
        )}
      </Box>

      {/* Sticky footer: save state on the left, actions on the right. */}
      <Box sx={{ position: 'sticky', bottom: 0, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', px: { xs: 2, sm: 3 }, py: 1.5 }}>
        <Stack direction="row" sx={{ maxWidth: 680, mx: 'auto', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color={dirty ? 'warning.main' : 'text.secondary'} sx={{ flex: 1, minWidth: 0, visibility: { xs: dirty ? 'hidden' : 'visible', sm: 'visible' } }} noWrap>
            {dirty ? 'You have unsaved changes' : '✓ All changes saved'}
          </Typography>
          {dirty && (
            <>
              <Button color="inherit" onClick={() => setItem(saved)}>
                Discard
              </Button>
              <Button variant="outlined" onClick={() => save()}>
                Save
              </Button>
            </>
          )}
          {step < STEPS.length - 1 && (
            <Button variant="contained" endIcon={<ArrowForwardRounded />} onClick={() => setStep(step + 1)}>
              Continue
            </Button>
          )}
        </Stack>
      </Box>
    </Box>
  )
}
