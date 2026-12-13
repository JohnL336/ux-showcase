import type { ReactNode } from 'react'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// One block of the builder form: a label, a short plain-language hint, then the control.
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

export function AgentAvatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  const letter = name.trim().charAt(0).toUpperCase() || 'A'
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: color, fontWeight: 700, fontSize: size * 0.42, borderRadius: size * 0.3 + 'px' }}>
      {letter}
    </Avatar>
  )
}
