import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import { mockReply } from './data.ts'
import type { Agent } from './data.ts'
import { AgentAvatar } from './parts.tsx'

type Message = { from: 'user' | 'agent'; text: string }
type Props = { agent: Agent; onClose?: () => void; onSend?: () => void }

export default function Preview({ agent, onClose, onSend }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  // The reply uses the settings at the moment it arrives, so edits made while "typing" still count.
  const agentRef = useRef(agent)
  useEffect(() => {
    agentRef.current = agent
  }, [agent])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const send = (text: string) => {
    const q = text.trim()
    if (!q || typing) return
    onSend?.()
    setMessages((m) => [...m, { from: 'user', text: q }])
    setDraft('')
    setTyping(true)
    window.setTimeout(() => {
      setMessages((m) => [...m, { from: 'agent', text: mockReply(agentRef.current, q) }])
      setTyping(false)
    }, 900)
  }

  const empty = messages.length === 0

  return (
    <Stack sx={{ height: '100%', minHeight: 0 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, height: 56, flexShrink: 0 }}>
        <Box>
          <Typography variant="subtitle2">Preview</Typography>
          <Typography variant="caption" color="text.secondary">
            Test your agent as a customer would see it
          </Typography>
        </Box>
        <Stack direction="row">
          <Tooltip title="Start a new chat">
            <span>
              <IconButton size="small" aria-label="Start a new chat" onClick={() => setMessages([])} disabled={empty}>
                <RestartAltRounded fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          {onClose && (
            <IconButton size="small" aria-label="Close preview" onClick={onClose}>
              <CloseRounded fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </Stack>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          p: 2,
          pt: 0,
          display: 'flex',
          backgroundImage: 'radial-gradient(#D9D8E2 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <Paper
          variant="outlined"
          sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', borderRadius: 3, overflow: 'hidden', boxShadow: '0 8px 24px rgba(23,21,31,0.06)' }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <AgentAvatar name={agent.name} color={agent.color} size={32} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap>
                {agent.name || 'Untitled agent'}
              </Typography>
              <Typography variant="caption" color="success.main" component="div">
                ● Online
              </Typography>
            </Box>
          </Stack>

          <Box ref={listRef} sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }} aria-live="polite">
            {empty ? (
              <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 1, pt: 4, px: 1 }}>
                <AgentAvatar name={agent.name} color={agent.color} size={52} />
                <Typography variant="h3" component="p">
                  {agent.name || 'Untitled agent'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {agent.description || 'Add a description on the Persona tab.'}
                </Typography>
                <Stack sx={{ gap: 1, mt: 2, width: '100%' }}>
                  {agent.starters.map((s) => (
                    <Chip key={s} label={s} variant="outlined" onClick={() => send(s)} sx={{ justifyContent: 'flex-start', height: 'auto', py: 1, '& .MuiChip-label': { whiteSpace: 'normal' } }} />
                  ))}
                </Stack>
              </Stack>
            ) : (
              <Stack sx={{ gap: 1.25 }}>
                {messages.map((m, i) => (
                  <Bubble key={i} from={m.from}>
                    {m.text}
                  </Bubble>
                ))}
                {typing && (
                  <Bubble from="agent">
                    <Box component="span" sx={{ letterSpacing: 3, color: 'text.secondary' }} aria-label="Typing">
                      •••
                    </Box>
                  </Bubble>
                )}
              </Stack>
            )}
          </Box>

          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault()
              send(draft)
            }}
            sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}
          >
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2.5, pl: 1.5, pr: 0.5, py: 0.5 }}>
              <InputBase
                fullWidth
                placeholder="Type a message…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                inputProps={{ 'aria-label': 'Message' }}
                sx={{ fontSize: 14 }}
              />
              <IconButton
                type="submit"
                size="small"
                aria-label="Send"
                disabled={!draft.trim() || typing}
                sx={{ bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' }, '&.Mui-disabled': { bgcolor: '#E6E5EC', color: '#fff' } }}
              >
                <ArrowUpwardRounded fontSize="small" />
              </IconButton>
            </Stack>
            <Typography variant="caption" color="text.secondary" component="p" sx={{ textAlign: 'center', mt: 0.75, fontSize: 11 }}>
              Preview only · replies are simulated in this prototype
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Stack>
  )
}

function Bubble({ from, children }: { from: 'user' | 'agent'; children: ReactNode }) {
  const mine = from === 'user'
  return (
    <Box
      sx={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '85%',
        px: 1.5,
        py: 1,
        borderRadius: 2.5,
        borderBottomRightRadius: mine ? 4 : undefined,
        borderBottomLeftRadius: mine ? undefined : 4,
        bgcolor: mine ? 'primary.main' : '#F2F1F6',
        color: mine ? '#fff' : 'text.primary',
        fontSize: 14,
        lineHeight: 1.5,
        whiteSpace: 'pre-wrap',
      }}
    >
      {children}
    </Box>
  )
}
