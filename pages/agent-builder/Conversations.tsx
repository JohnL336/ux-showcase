import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import MenuRounded from '@mui/icons-material/MenuRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import ThumbUpOutlined from '@mui/icons-material/ThumbUpOutlined'
import ThumbDownOutlined from '@mui/icons-material/ThumbDownOutlined'
import ThumbUpRounded from '@mui/icons-material/ThumbUpRounded'
import ThumbDownRounded from '@mui/icons-material/ThumbDownRounded'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import ForumOutlined from '@mui/icons-material/ForumOutlined'
import { needsAttention } from './data.ts'
import type { AgentRecord, Conversation } from './data.ts'
import { AgentAvatar } from './parts.tsx'

type Rating = Conversation['rating']

type Props = {
  conversations: Conversation[]
  agents: AgentRecord[]
  showMenuButton: boolean
  onOpenNav: () => void
  onRate: (id: string, rating: Rating) => void
  onTeach: (id: string, question: string, answer: string) => void
  onOpenAgent: (agentId: string) => void
}

const DAYS: Conversation['day'][] = ['Today', 'Yesterday', 'Earlier this week']

export default function ConversationsPage({ conversations, agents, showMenuButton, onOpenNav, onRate, onTeach, onOpenAgent }: Props) {
  const theme = useTheme()
  const split = useMediaQuery(theme.breakpoints.up('md'))
  const [query, setQuery] = useState('')
  const [agentId, setAgentId] = useState('all')
  const [filter, setFilter] = useState<'all' | 'attention'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(split ? conversations[0]?.id ?? null : null)

  const agentOf = (c: Conversation) => agents.find((r) => r.id === c.agentId)
  const q = query.trim().toLowerCase()
  const shown = conversations.filter(
    (c) =>
      (agentId === 'all' || c.agentId === agentId) &&
      (filter === 'all' || needsAttention(c)) &&
      (!q || c.customer.toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q))),
  )
  const selected = conversations.find((c) => c.id === selectedId)
  const attention = conversations.filter(needsAttention).length

  const list = (
    <Stack sx={{ height: '100%', minHeight: 0 }}>
      <Stack sx={{ gap: 1.25, p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          size="small"
          placeholder="Search questions or people"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          slotProps={{
            htmlInput: { 'aria-label': 'Search conversations' },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Stack direction="row" sx={{ gap: 1 }}>
          <TextField select size="small" value={agentId} onChange={(e) => setAgentId(e.target.value)} sx={{ flex: 1, minWidth: 0 }} slotProps={{ htmlInput: { 'aria-label': 'Agent' } }}>
            <MenuItem value="all">All agents</MenuItem>
            {agents.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                {r.agent.name || 'Untitled agent'}
              </MenuItem>
            ))}
          </TextField>
          <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} aria-label="Show">
            <ToggleButton value="all" sx={{ px: 1.5 }}>
              All
            </ToggleButton>
            <ToggleButton value="attention" sx={{ px: 1.5, gap: 0.75 }}>
              Needs attention
              {attention > 0 && <Box component="span" sx={{ minWidth: 18, height: 18, px: 0.5, borderRadius: 9, bgcolor: 'warning.main', color: '#fff', fontSize: 11, lineHeight: '18px' }}>{attention}</Box>}
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1 }}>
        {shown.length === 0 ? (
          <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 0.5, py: 6, px: 2, color: 'text.secondary' }}>
            <CheckCircleRounded sx={{ color: 'success.main', fontSize: 32 }} />
            <Typography variant="subtitle2" color="text.primary">
              {filter === 'attention' ? 'Nothing needs your attention' : 'No conversations match'}
            </Typography>
            <Typography variant="caption">{filter === 'attention' ? 'Your agents answered everything.' : 'Try another word or agent.'}</Typography>
          </Stack>
        ) : (
          DAYS.map((day) => {
            const items = shown.filter((c) => c.day === day)
            if (!items.length) return null
            return (
              <Box key={day} sx={{ mb: 1 }}>
                <Typography variant="overline" color="text.secondary" component="h2" sx={{ px: 1.5, display: 'block', mt: 1 }}>
                  {day}
                </Typography>
                {items.map((c) => (
                  <ConversationListItem key={c.id} conversation={c} agent={agentOf(c)} selected={c.id === selectedId} onClick={() => setSelectedId(c.id)} />
                ))}
              </Box>
            )
          })
        )}
      </Box>
    </Stack>
  )

  const detail = selected ? (
    <Transcript
      conversation={selected}
      agent={agentOf(selected)}
      onBack={split ? undefined : () => setSelectedId(null)}
      onRate={(r) => onRate(selected.id, r)}
      onTeach={(question, answer) => onTeach(selected.id, question, answer)}
      onOpenAgent={() => onOpenAgent(selected.agentId)}
    />
  ) : (
    <Stack sx={{ height: '100%', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', gap: 1 }}>
      <ForumOutlined />
      <Typography variant="body2">Choose a conversation to read it</Typography>
    </Stack>
  )

  return (
    <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {(split || !selected) && (
        <Box sx={{ px: { xs: 2, sm: 3 }, pt: { xs: 2, sm: 3 }, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 2 }}>
            {showMenuButton && (
              <IconButton edge="start" aria-label="Open menu" onClick={onOpenNav}>
                <MenuRounded />
              </IconButton>
            )}
            <Box>
              <Typography variant="h1">Conversations</Typography>
              <Typography color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                What people asked your agents, and where they could do better.
              </Typography>
            </Box>
          </Stack>
          <StatTiles conversations={conversations} onShowAttention={() => setFilter('attention')} />
        </Box>
      )}

      <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
        {split ? (
          <>
            <Box sx={{ width: 360, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider' }}>{list}</Box>
            <Box sx={{ flex: 1, minWidth: 0, bgcolor: 'background.default' }}>{detail}</Box>
          </>
        ) : (
          <Box sx={{ flex: 1, minWidth: 0 }}>{selected ? detail : list}</Box>
        )}
      </Box>
    </Box>
  )
}

export function StatTiles({ conversations, onShowAttention }: { conversations: Conversation[]; onShowAttention?: () => void }) {
  const total = conversations.length
  const answered = conversations.filter((c) => !c.messages.some((m) => m.unanswered)).length
  const rated = conversations.filter((c) => c.rating)
  const happy = rated.filter((c) => c.rating === 'up').length
  const attention = conversations.filter(needsAttention).length

  const tiles = [
    { label: 'Conversations this week', value: String(total) },
    { label: 'Answered without help', value: `${Math.round((answered / Math.max(total, 1)) * 100)}%` },
    { label: 'Thumbs up', value: rated.length ? `${happy} of ${rated.length}` : '–' },
  ]

  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
      {tiles.map((t) => (
        <Paper key={t.label} variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
          <Typography variant="caption" color="text.secondary">
            {t.label}
          </Typography>
          <Typography variant="h2" component="p">
            {t.value}
          </Typography>
        </Paper>
      ))}
      <Paper
        component={ButtonBase}
        variant="outlined"
        onClick={onShowAttention}
        disabled={!attention}
        sx={{
          p: 1.5,
          borderRadius: 2.5,
          display: 'block',
          textAlign: 'left',
          borderColor: attention ? '#F1D5AE' : 'divider',
          bgcolor: attention ? 'warning.light' : 'background.paper',
        }}
      >
        <Typography variant="caption" color={attention ? 'warning.main' : 'text.secondary'} component="span" sx={{ display: 'block', fontWeight: 600 }}>
          Needs attention {attention > 0 && '→'}
        </Typography>
        <Typography variant="h2" component="span" sx={{ display: 'block' }}>
          {attention}
        </Typography>
      </Paper>
    </Box>
  )
}

export function ConversationListItem({ conversation: c, agent, selected, onClick }: { conversation: Conversation; agent?: AgentRecord; selected: boolean; onClick: () => void }) {
  const first = c.messages.find((m) => m.from === 'customer')?.text ?? ''
  const flagged = needsAttention(c)
  return (
    <ButtonBase
      onClick={onClick}
      aria-current={selected || undefined}
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'flex-start',
        gap: 1.25,
        textAlign: 'left',
        p: 1.5,
        borderRadius: 2,
        bgcolor: selected ? 'primary.light' : 'transparent',
        '&:hover': { bgcolor: selected ? 'primary.light' : '#F6F6F8' },
      }}
    >
      {agent && <AgentAvatar name={agent.agent.name} color={agent.agent.color} size={28} />}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1 }}>
          <Typography variant="subtitle2" component="span" noWrap sx={{ flex: 1 }}>
            {first}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="span" sx={{ flexShrink: 0 }}>
            {c.time}
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, mt: 0.25 }}>
          <Typography variant="caption" color="text.secondary" component="span" noWrap sx={{ flex: 1 }}>
            {c.customer} · {agent?.agent.name ?? 'Deleted agent'}
          </Typography>
          {flagged && <ErrorOutlineRounded sx={{ fontSize: 16, color: 'warning.main' }} aria-label="Needs attention" />}
          {c.taught && <CheckCircleRounded sx={{ fontSize: 16, color: 'success.main' }} aria-label="Answer taught" />}
          {!flagged && c.rating === 'up' && <ThumbUpRounded sx={{ fontSize: 14, color: 'text.secondary' }} aria-label="Thumbs up" />}
        </Stack>
      </Box>
    </ButtonBase>
  )
}

type TranscriptProps = {
  conversation: Conversation
  agent?: AgentRecord
  onBack?: () => void
  onRate: (rating: Rating) => void
  onTeach: (question: string, answer: string) => void
  onOpenAgent: () => void
}

export function Transcript({ conversation: c, agent, onBack, onRate, onTeach, onOpenAgent }: TranscriptProps) {
  const [teaching, setTeaching] = useState<string | null>(null)
  // The answer to fix: the first one the agent couldn't give, or its last answer when rated down.
  const missIndex = c.messages.findIndex((m) => m.unanswered)
  const fixIndex = missIndex >= 0 ? missIndex : c.rating === 'down' ? c.messages.map((m) => m.from).lastIndexOf('agent') : -1
  const questionFor = (i: number) => [...c.messages.slice(0, i)].reverse().find((m) => m.from === 'customer')?.text ?? ''

  return (
    <Stack sx={{ height: '100%', minHeight: 0 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, px: 2, py: 1.5, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        {onBack && (
          <IconButton edge="start" aria-label="Back to conversations" onClick={onBack}>
            <ArrowBackRounded />
          </IconButton>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap>
            {c.customer}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            {c.day} at {c.time} · {c.channel} · {agent?.agent.name ?? 'Deleted agent'}
          </Typography>
        </Box>
        <Tooltip title="Good answers">
          <IconButton aria-label="Thumbs up" aria-pressed={c.rating === 'up'} onClick={() => onRate(c.rating === 'up' ? undefined : 'up')} sx={{ color: c.rating === 'up' ? 'success.main' : undefined }}>
            {c.rating === 'up' ? <ThumbUpRounded fontSize="small" /> : <ThumbUpOutlined fontSize="small" />}
          </IconButton>
        </Tooltip>
        <Tooltip title="Something was wrong">
          <IconButton aria-label="Thumbs down" aria-pressed={c.rating === 'down'} onClick={() => onRate(c.rating === 'down' ? undefined : 'down')} sx={{ color: c.rating === 'down' ? 'error.main' : undefined }}>
            {c.rating === 'down' ? <ThumbDownRounded fontSize="small" /> : <ThumbDownOutlined fontSize="small" />}
          </IconButton>
        </Tooltip>
        {agent && (
          <Button variant="outlined" size="small" onClick={onOpenAgent} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            Edit agent
          </Button>
        )}
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
        <Stack sx={{ gap: 2, maxWidth: 640, mx: 'auto' }}>
          {c.taught && (
            <Alert severity="success" sx={{ borderRadius: 2.5 }}>
              You taught {agent?.agent.name ?? 'the agent'} the answer. It's saved on its Knowledge tab and used from now on.
            </Alert>
          )}
          {c.messages.map((m, i) => {
            const mine = m.from === 'customer'
            const fix = i === fixIndex && !c.taught
            return (
              <Box key={i} sx={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, textAlign: mine ? 'right' : 'left' }}>
                  {mine ? c.customer : agent?.agent.name ?? 'Agent'} · {m.time}
                </Typography>
                <Box
                  sx={{
                    px: 1.75,
                    py: 1.25,
                    borderRadius: 2.5,
                    fontSize: 14,
                    lineHeight: 1.55,
                    bgcolor: mine ? 'primary.main' : 'background.paper',
                    color: mine ? '#fff' : 'text.primary',
                    border: mine ? 'none' : '1px solid',
                    borderColor: fix ? 'warning.main' : 'divider',
                  }}
                >
                  {m.text}
                </Box>
                {m.source && (
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, mt: 0.5, color: 'text.secondary' }}>
                    <DescriptionOutlined sx={{ fontSize: 14 }} />
                    <Typography variant="caption">From {m.source}</Typography>
                  </Stack>
                )}
                {fix && (
                  <Paper variant="outlined" sx={{ mt: 1, p: 1.5, borderRadius: 2.5, bgcolor: 'warning.light', borderColor: '#F1D5AE' }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      {m.unanswered ? "The agent didn't know this." : 'This answer was marked as wrong.'} Tell it the right answer once and it will use it next time.
                    </Typography>
                    <Button size="small" variant="contained" startIcon={<SchoolOutlined fontSize="small" />} onClick={() => setTeaching(questionFor(i))}>
                      Teach the answer
                    </Button>
                  </Paper>
                )}
              </Box>
            )
          })}
          <Chip label="End of conversation" size="small" variant="outlined" sx={{ alignSelf: 'center', color: 'text.secondary', mt: 1 }} />
        </Stack>
      </Box>

      <TeachDialog
        open={teaching !== null}
        question={teaching ?? ''}
        agentName={agent?.agent.name ?? 'your agent'}
        onClose={() => setTeaching(null)}
        onSave={(answer) => {
          onTeach(teaching ?? '', answer)
          setTeaching(null)
        }}
      />
    </Stack>
  )
}

export function TeachDialog({ open, question, agentName, onClose, onSave }: { open: boolean; question: string; agentName: string; onClose: () => void; onSave: (answer: string) => void }) {
  const [answer, setAnswer] = useState('')
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: 4 } }, transition: { onExited: () => setAnswer('') } }}
    >
      <DialogTitle sx={{ pb: 0.5 }}>Teach {agentName} the answer</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          It will use your answer whenever someone asks something similar.
        </Typography>
        <Paper variant="outlined" sx={{ p: 1.5, mb: 2, borderRadius: 2.5, bgcolor: 'background.default' }}>
          <Typography variant="caption" color="text.secondary">
            Customer asked
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            “{question}”
          </Typography>
        </Paper>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          label="The right answer"
          placeholder="Like “Yes, we deliver to Headingley for €5. Order by 2pm for same-day delivery.”"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" disabled={!answer.trim()} onClick={() => onSave(answer.trim())}>
          Save answer
        </Button>
      </DialogActions>
    </Dialog>
  )
}
