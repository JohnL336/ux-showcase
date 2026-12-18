import type { ReactNode } from 'react'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MenuRounded from '@mui/icons-material/MenuRounded'
import type { Status } from './data.ts'

// Small shared pieces. Every screen is built from these plus plain MUI.

// Page title row. The h1 is what the app focuses after every screen change, so each screen has exactly one.
export function PageHeader({
  title,
  subtitle,
  action,
  showMenuButton,
  onOpenNav,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  showMenuButton?: boolean
  onOpenNav?: () => void
}) {
  return (
    <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.5, mb: 3 }}>
      {showMenuButton && (
        <IconButton edge="start" aria-label="Open menu" onClick={onOpenNav} sx={{ mt: -0.5 }}>
          <MenuRounded />
        </IconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h1">{title}</Typography>
        {subtitle && (
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  )
}

// One block of a form: a label (h2), a short plain-language hint, then the control.
export function Section({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ alignItems: { xs: 'flex-start', sm: 'flex-end' }, justifyContent: 'space-between', gap: { xs: 1, sm: 2 }, mb: 1 }}
      >
        <Box>
          <Typography variant="subtitle1" component="h2">
            {title}
          </Typography>
          {hint && (
            <Typography variant="body2" color="text.secondary">
              {hint}
            </Typography>
          )}
        </Box>
        {action}
      </Stack>
      {children}
    </Box>
  )
}

export function ItemAvatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  const letter = name.trim().charAt(0).toUpperCase() || '?'
  return (
    <Avatar aria-hidden sx={{ width: size, height: size, bgcolor: color, fontWeight: 700, fontSize: size * 0.42, borderRadius: size * 0.3 + 'px' }}>
      {letter}
    </Avatar>
  )
}

export function StatusChip({ status }: { status: Status }) {
  const live = status === 'live'
  return (
    <Chip
      size="small"
      label={live ? 'Live' : 'Draft'}
      sx={{ bgcolor: live ? 'success.light' : '#F0EFF4', color: live ? 'success.main' : 'text.secondary', height: 22, fontSize: 11 }}
    />
  )
}

// Empty states always say what goes here and offer the one next action.
export function EmptyState({ icon, title, text, action, onAction }: { icon: ReactNode; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <Stack sx={{ alignItems: 'center', textAlign: 'center', py: 8, px: 2, gap: 1 }}>
      <Box sx={{ width: 56, height: 56, borderRadius: 3, bgcolor: 'primary.light', color: 'primary.main', display: 'grid', placeItems: 'center', mb: 1 }}>{icon}</Box>
      <Typography variant="h3" component="h2">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
        {text}
      </Typography>
      {action && (
        <Button variant="contained" onClick={onAction} sx={{ mt: 1 }}>
          {action}
        </Button>
      )}
    </Stack>
  )
}

// Read by screen readers, not shown.
export const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const
