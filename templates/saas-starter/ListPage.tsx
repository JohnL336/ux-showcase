import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import DashboardOutlined from '@mui/icons-material/DashboardOutlined'
import { TEMPLATES } from './data.ts'
import type { ItemRecord, Template } from './data.ts'
import { EmptyState, ItemAvatar, PageHeader, StatusChip } from './parts.tsx'

type Filter = 'all' | 'live' | 'draft'

type Props = {
  items: ItemRecord[]
  showMenuButton: boolean
  onOpenNav: () => void
  onOpen: (id: string) => void
  onCreate: (template?: Template) => void
}

export function ItemCard({ record, onOpen }: { record: ItemRecord; onOpen: () => void }) {
  const { item } = record
  return (
    <Paper variant="outlined" component={ButtonBase} onClick={onOpen} sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2, borderRadius: 3, '&:hover': { borderColor: 'primary.main' } }}>
      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'flex-start' }}>
        <ItemAvatar name={item.name} color={item.color} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h4" component="span" noWrap>
              {item.name || 'Untitled __ITEM__'}
            </Typography>
            <StatusChip status={item.status} />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.description || 'No description yet.'}
          </Typography>
        </Box>
      </Stack>
      <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.5 }}>
        {record.activity ? `${record.activity} this week` : 'No activity yet'} · Edited {record.edited}
      </Typography>
    </Paper>
  )
}

export default function ListPage({ items, showMenuButton, onOpenNav, onOpen, onCreate }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const count = (f: Filter) => items.filter((r) => f === 'all' || r.item.status === f).length
  const shown = items.filter(
    (r) => (filter === 'all' || r.item.status === filter) && `${r.item.name} ${r.item.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto' }}>
      <Box sx={{ maxWidth: 1120, mx: 'auto', px: { xs: 2, sm: 4 }, py: { xs: 2.5, sm: 4 } }}>
        <PageHeader
          title="__Items__"
          subtitle="One line that says what this list is for, in the customer's words."
          showMenuButton={showMenuButton}
          onOpenNav={onOpenNav}
          action={
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => onCreate()} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Create __ITEM__
            </Button>
          }
        />

        {items.length === 0 ? (
          <EmptyState icon={<DashboardOutlined />} title="No __ITEMS__ yet" text="Say what a __ITEM__ does for them and how long the first one takes." action="Create your first __ITEM__" onAction={() => onCreate()} />
        ) : (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mb: 2.5 }}>
              <TextField
                size="small"
                placeholder="Search __ITEMS__"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                sx={{ flex: 1, maxWidth: { sm: 360 } }}
                slotProps={{
                  htmlInput: { 'aria-label': 'Search __ITEMS__' },
                  input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> },
                }}
              />
              <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)} aria-label="Filter by status">
                <ToggleButton value="all">All {count('all')}</ToggleButton>
                <ToggleButton value="live">Live {count('live')}</ToggleButton>
                <ToggleButton value="draft">Drafts {count('draft')}</ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            {shown.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
                Nothing matches “{query}”.
              </Typography>
            ) : (
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' } }}>
                {shown.map((r) => (
                  <ItemCard key={r.id} record={r} onOpen={() => onOpen(r.id)} />
                ))}
              </Box>
            )}
          </>
        )}

        <Typography variant="h3" component="h2" sx={{ mt: 5, mb: 1.5 }}>
          Start from a template
        </Typography>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
          {TEMPLATES.map((t) => (
            <Paper key={t.id} variant="outlined" component={ButtonBase} onClick={() => onCreate(t)} sx={{ display: 'block', textAlign: 'left', p: 2, borderRadius: 3 }}>
              <Typography variant="subtitle1" component="span" sx={{ display: 'block' }}>
                {t.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" component="span" sx={{ display: 'block' }}>
                {t.summary}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
