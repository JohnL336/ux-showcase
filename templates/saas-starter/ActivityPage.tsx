import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import InsightsOutlined from '@mui/icons-material/InsightsOutlined'
import { EmptyState, PageHeader } from './parts.tsx'

// The "results" screen: what happened after publishing, and what needs fixing.
// (In the agent builder this was Conversations: stat tiles, a list + detail, and a fix flow.)
type Props = { showMenuButton: boolean; onOpenNav: () => void }

export function StatTiles({ stats }: { stats: { label: string; value: string; attention?: boolean }[] }) {
  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${stats.length}, 1fr)` }, mb: 3 }}>
      {stats.map((s) => (
        <Paper key={s.label} variant="outlined" sx={{ p: 2, borderRadius: 3, bgcolor: s.attention ? 'warning.light' : undefined }}>
          <Typography variant="caption" color="text.secondary" component="div">
            {s.label}
          </Typography>
          <Typography variant="h2" component="div">
            {s.value}
          </Typography>
        </Paper>
      ))}
    </Box>
  )
}

export default function ActivityPage({ showMenuButton, onOpenNav }: Props) {
  return (
    <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto' }}>
      <Box sx={{ maxWidth: 1120, mx: 'auto', px: { xs: 2, sm: 4 }, py: { xs: 2.5, sm: 4 } }}>
        <PageHeader title="Activity" subtitle="What happened, and where it could do better." showMenuButton={showMenuButton} onOpenNav={onOpenNav} />
        <StatTiles
          stats={[
            { label: 'This week', value: '0' },
            { label: 'Success rate', value: '–' },
            { label: 'Rated', value: '–' },
            { label: 'Needs attention', value: '0', attention: true },
          ]}
        />
        <Paper variant="outlined" sx={{ borderRadius: 3 }}>
          <EmptyState icon={<InsightsOutlined />} title="Nothing here yet" text="Design this screen after the list and the editor. Use a list + detail layout on desktop and list → detail on phones." />
        </Paper>
      </Box>
    </Box>
  )
}
