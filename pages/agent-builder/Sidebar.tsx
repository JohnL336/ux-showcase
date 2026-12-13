import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import LinearProgress from '@mui/material/LinearProgress'
import Avatar from '@mui/material/Avatar'
import Paper from '@mui/material/Paper'
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined'
import ForumOutlined from '@mui/icons-material/ForumOutlined'
import LibraryBooksOutlined from '@mui/icons-material/LibraryBooksOutlined'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import AddRounded from '@mui/icons-material/AddRounded'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'

const NAV = [
  { key: 'agents', label: 'Agents', icon: <SmartToyOutlined fontSize="small" /> },
  { key: 'conversations', label: 'Conversations', icon: <ForumOutlined fontSize="small" /> },
  { key: 'library', label: 'Knowledge library', icon: <LibraryBooksOutlined fontSize="small" /> },
  { key: 'settings', label: 'Settings', icon: <SettingsOutlined fontSize="small" /> },
]

export type Section = 'agents' | 'conversations'

// Read by screen readers, not shown.
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const

export type SetupStep = { label: string; done: boolean }

type Props = {
  steps: SetupStep[]
  current?: Section
  attention?: number
  onNavigate?: (section: Section) => void
  onNewAgent?: () => void
  onGettingStarted?: () => void
}

export default function Sidebar({ steps, current = 'agents', attention = 0, onNavigate, onNewAgent, onGettingStarted }: Props) {
  const stepsDone = steps.filter((st) => st.done).length
  const next = steps.find((st) => !st.done)
  return (
    <Stack sx={{ height: '100%', p: 1.5, gap: 1.5 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, px: 1, py: 0.5 }}>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <AutoAwesome sx={{ fontSize: 16 }} />
        </Box>
        <Typography variant="h4" component="div">
          Helpmate
        </Typography>
      </Stack>

      <Button variant="outlined" color="inherit" startIcon={<AddRounded />} onClick={onNewAgent} sx={{ justifyContent: 'flex-start', borderColor: 'divider' }}>
        New agent
      </Button>

      <List component="div" dense disablePadding sx={{ display: 'grid', gap: 0.25 }}>
        {NAV.map((item) => (
          <ListItemButton
            key={item.key}
            selected={item.key === current}
            // Knowledge library and Settings are out of scope for this prototype.
            disabled={item.key !== 'agents' && item.key !== 'conversations'}
            onClick={() => onNavigate?.(item.key as Section)}
            sx={{ '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.dark' } }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} slotProps={{ primary: { noWrap: true, sx: { fontWeight: 600, fontSize: '0.85rem' } } }} />
            {(item.key === 'library' || item.key === 'settings') && (
              <Typography variant="caption" component="span" sx={{ fontSize: 10, fontWeight: 700, px: 0.75, borderRadius: 1, bgcolor: '#ECEBF2' }}>
                Soon
              </Typography>
            )}
            {item.key === 'conversations' && attention > 0 && (
              <Box component="span" sx={{ minWidth: 20, height: 20, px: 0.5, borderRadius: 10, bgcolor: 'warning.main', color: '#fff', fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center' }}>
                {attention}
                <Box component="span" sx={visuallyHidden}>
                  {' '}need attention
                </Box>
              </Box>
            )}
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flex: 1 }} />

      {/* Setup checklist. It names the next step and takes you there. */}
      <Paper
        variant="outlined"
        component={next ? ButtonBase : 'div'}
        onClick={next ? onGettingStarted : undefined}
        sx={{ p: 1.5, borderRadius: 2.5, display: 'block', width: '100%', boxSizing: 'border-box', textAlign: 'left', whiteSpace: 'normal', '&:hover': next ? { borderColor: '#CFC8F8' } : undefined }}
      >
        <Typography variant="subtitle2" component="span" sx={{ display: 'block' }}>
          {next ? 'Getting started' : 'You’re all set'}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
          {next ? `Next: ${next.label}` : 'Your agent is live.'}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={(stepsDone / steps.length) * 100}
          aria-label={`${stepsDone} of ${steps.length} setup steps done`}
          sx={{ mt: 1, height: 6, borderRadius: 9, bgcolor: '#ECEBF2', '& .MuiLinearProgress-bar': { bgcolor: next ? 'primary.main' : 'success.main' } }}
        />
      </Paper>

      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, px: 0.5 }}>
        <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: '#17151F' }}>MK</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            Maya Kowalski
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            Northside Bakery
          </Typography>
        </Box>
      </Stack>
    </Stack>
  )
}
