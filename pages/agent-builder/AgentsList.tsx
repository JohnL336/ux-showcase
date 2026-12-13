import { useState } from 'react'
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import MenuRounded from '@mui/icons-material/MenuRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import ForumOutlined from '@mui/icons-material/ForumOutlined'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined'
import { TEMPLATES } from './data.ts'
import type { AgentRecord, Template } from './data.ts'
import { AgentAvatar } from './parts.tsx'

type Filter = 'all' | 'live' | 'draft'

type Props = {
  agents: AgentRecord[]
  showMenuButton: boolean
  onOpenNav: () => void
  onOpen: (id: string) => void
  onCreate: (template?: Template) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

const GRID = { display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }

export default function AgentsList({ agents, showMenuButton, onOpenNav, onOpen, onCreate, onDuplicate, onDelete }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const shown = agents.filter((r) => {
    const q = query.trim().toLowerCase()
    const matches = !q || r.agent.name.toLowerCase().includes(q) || r.agent.description.toLowerCase().includes(q)
    const status = filter === 'all' || (filter === 'live') === r.agent.published
    return matches && status
  })

  return (
    <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto', bgcolor: 'background.paper' }}>
      <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 2, sm: 4 }, py: { xs: 2, sm: 4 } }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 3 }}>
          {showMenuButton && (
            <IconButton edge="start" aria-label="Open menu" onClick={onOpenNav}>
              <MenuRounded />
            </IconButton>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h1">Agents</Typography>
            <Typography color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              Assistants that answer questions for your customers and team.
            </Typography>
          </Box>
          {agents.length > 0 && (
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => onCreate()}>
              Create agent
            </Button>
          )}
        </Stack>

        {agents.length === 0 ? (
          <EmptyState onCreate={() => onCreate()} />
        ) : (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mb: 2.5 }}>
              <TextField
                size="small"
                placeholder="Search agents"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                sx={{ flex: 1, maxWidth: { sm: 320 } }}
                slotProps={{
                  htmlInput: { 'aria-label': 'Search agents' },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRounded fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} aria-label="Filter by status">
                <ToggleButton value="all" sx={{ px: 2 }}>
                  All {agents.length}
                </ToggleButton>
                <ToggleButton value="live" sx={{ px: 2 }}>
                  Live {agents.filter((r) => r.agent.published).length}
                </ToggleButton>
                <ToggleButton value="draft" sx={{ px: 2 }}>
                  Drafts {agents.filter((r) => !r.agent.published).length}
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            {shown.length === 0 ? (
              <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                <Typography variant="subtitle1">No agents match</Typography>
                <Typography variant="body2" color="text.secondary">
                  Try another word or show all agents.
                </Typography>
              </Paper>
            ) : (
              <Box sx={GRID}>
                {shown.map((r) => (
                  <AgentCard key={r.id} record={r} onOpen={() => onOpen(r.id)} onDuplicate={() => onDuplicate(r.id)} onDelete={() => onDelete(r.id)} />
                ))}
                <NewAgentCard onClick={() => onCreate()} />
              </Box>
            )}
          </>
        )}

        <Box sx={{ mt: 6 }}>
          <Typography variant="h3" component="h2">
            Start from a template
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            A ready-made name, job, tone and starter questions. You can change all of it.
          </Typography>
          <Box sx={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {TEMPLATES.map((t) => (
              <TemplateCard key={t.id} template={t} onClick={() => onCreate(t)} />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export function AgentCard({ record, onOpen, onDuplicate, onDelete }: { record: AgentRecord; onOpen: () => void; onDuplicate: () => void; onDelete: () => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const { agent } = record
  const ready = agent.sources.filter((s) => s.status === 'ready').length
  const close = () => setAnchor(null)

  return (
    <Paper variant="outlined" sx={{ position: 'relative', borderRadius: 3, transition: 'border-color .15s, box-shadow .15s', '&:hover': { borderColor: '#CFC8F8', boxShadow: '0 6px 20px rgba(23,21,31,0.06)' } }}>
      <ButtonBase onClick={onOpen} sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2, borderRadius: 3 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 1.5, pr: 4 }}>
          <AgentAvatar name={agent.name} color={agent.color} size={40} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" noWrap>
              {agent.name || 'Untitled agent'}
            </Typography>
            <StatusChip live={agent.published} />
          </Box>
        </Stack>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ minHeight: 42, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {agent.description || 'No description yet.'}
        </Typography>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 2, mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', color: 'text.secondary' }}>
          <Meta icon={<ForumOutlined sx={{ fontSize: 16 }} />} text={agent.published ? `${record.chatsThisWeek} chats this week` : 'Not live yet'} />
          <Meta icon={<DescriptionOutlined sx={{ fontSize: 16 }} />} text={`${ready} source${ready === 1 ? '' : 's'}`} />
        </Stack>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75 }}>
          {record.edited}
        </Typography>
      </ButtonBase>
      <IconButton size="small" aria-label={`More actions for ${agent.name || 'Untitled agent'}`} onClick={(e) => setAnchor(e.currentTarget)} sx={{ position: 'absolute', top: 12, right: 12 }}>
        <MoreHorizRounded fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuItem onClick={() => (close(), onOpen())}>
          <ListItemIcon>
            <EditOutlined fontSize="small" />
          </ListItemIcon>
          Edit
        </MenuItem>
        <MenuItem onClick={() => (close(), onDuplicate())}>
          <ListItemIcon>
            <ContentCopyRounded fontSize="small" />
          </ListItemIcon>
          Duplicate
        </MenuItem>
        <MenuItem onClick={() => (close(), onDelete())} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineRounded fontSize="small" />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>
    </Paper>
  )
}

export function StatusChip({ live }: { live: boolean }) {
  return (
    <Chip
      size="small"
      label={live ? 'Live' : 'Draft'}
      sx={{ height: 20, fontSize: 11, bgcolor: live ? 'success.light' : '#F0EFF4', color: live ? 'success.main' : 'text.secondary' }}
    />
  )
}

function Meta({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
      {icon}
      <Typography variant="caption">{text}</Typography>
    </Stack>
  )
}

export function NewAgentCard({ onClick }: { onClick: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        minHeight: 180,
        border: '1.5px dashed',
        borderColor: 'divider',
        borderRadius: 3,
        flexDirection: 'column',
        gap: 1,
        color: 'text.secondary',
        '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.light' },
      }}
    >
      <AddRounded />
      <Typography variant="subtitle2" component="span">
        Create agent
      </Typography>
    </ButtonBase>
  )
}

export function TemplateCard({ template, onClick }: { template: Template; onClick: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        display: 'block',
        textAlign: 'left',
        p: 2,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: '#FBFBFD',
        '&:hover': { borderColor: '#CFC8F8', bgcolor: 'background.paper' },
      }}
    >
      <Box sx={{ width: 32, height: 32, borderRadius: 2, bgcolor: template.color, color: '#fff', display: 'grid', placeItems: 'center', mb: 1.5 }}>
        <SmartToyOutlined sx={{ fontSize: 18 }} />
      </Box>
      <Typography variant="subtitle2" component="span" sx={{ display: 'block' }}>
        {template.title}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
        {template.hint}
      </Typography>
    </ButtonBase>
  )
}

export function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, py: { xs: 5, sm: 7 }, px: 3, textAlign: 'center', bgcolor: '#FBFBFD' }}>
      <Box sx={{ width: 64, height: 64, mx: 'auto', mb: 2, borderRadius: 4, bgcolor: 'primary.light', color: 'primary.main', display: 'grid', placeItems: 'center' }}>
        <SmartToyOutlined sx={{ fontSize: 32 }} />
      </Box>
      <Typography variant="h3" component="h2">
        No agents yet
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 380, mx: 'auto', mt: 0.5, mb: 3 }}>
        Create your first agent to answer customer questions in a couple of minutes. Or pick a template below.
      </Typography>
      <Button variant="contained" size="large" startIcon={<AddRounded />} onClick={onCreate}>
        Create your first agent
      </Button>
    </Paper>
  )
}
