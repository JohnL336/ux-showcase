import { useState } from 'react'
import type { ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import LockOutlined from '@mui/icons-material/LockOutlined'
import LinkRounded from '@mui/icons-material/LinkRounded'
import CodeRounded from '@mui/icons-material/CodeRounded'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import type { Agent, Visibility } from './data.ts'
import { Section } from './parts.tsx'

type Props = { agent: Agent; update: (patch: Partial<Agent>) => void; onPublish: () => void }

const OPTIONS: { value: Visibility; title: string; hint: string; icon: ReactNode }[] = [
  { value: 'private', title: 'Only me', hint: 'Keep testing in the preview. Nobody else can use it.', icon: <LockOutlined /> },
  { value: 'link', title: 'Anyone with the link', hint: 'Share a chat page by email, social media or a QR code.', icon: <LinkRounded /> },
  { value: 'embed', title: 'On my website', hint: 'A chat bubble in the corner of your site. Paste one line of code.', icon: <CodeRounded /> },
]

export default function ShareTab({ agent, update, onPublish }: Props) {
  const [copied, setCopied] = useState<string | null>(null)
  const slug = (agent.name || 'my-agent').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const link = `https://chat.helpmate.app/${slug}`
  const snippet = `<script src="https://cdn.helpmate.app/widget.js" data-agent="${slug}" async></script>`

  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(key)
    window.setTimeout(() => setCopied(null), 1500)
  }

  return (
    <Stack sx={{ gap: 4 }}>
      <Section title="Who can use it?" hint="You can change this at any time.">
        <Stack sx={{ gap: 1 }} role="radiogroup" aria-label="Who can use it">
          {OPTIONS.map((o) => {
            const selected = agent.visibility === o.value
            return (
              <Paper
                key={o.value}
                variant="outlined"
                component="label"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                  pl: 2,
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  borderColor: selected ? 'primary.main' : 'divider',
                  bgcolor: selected ? 'primary.light' : 'background.paper',
                }}
              >
                <Box sx={{ color: selected ? 'primary.main' : 'text.secondary', display: 'flex' }}>{o.icon}</Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2">{o.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {o.hint}
                  </Typography>
                </Box>
                <Radio checked={selected} onChange={() => update({ visibility: o.value, published: false })} value={o.value} />
              </Paper>
            )
          })}
        </Stack>
      </Section>

      {agent.visibility === 'link' && (
        <Section title="Chat link">
          <Stack direction="row" sx={{ gap: 1 }}>
            <TextField size="small" fullWidth value={link} slotProps={{ htmlInput: { readOnly: true, 'aria-label': 'Chat link' } }} />
            <CopyButton done={copied === 'link'} onClick={() => copy('link', link)} />
          </Stack>
        </Section>
      )}

      {agent.visibility === 'embed' && (
        <Section title="Code for your website" hint="Paste it before </body> on every page where the chat should appear.">
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2.5, bgcolor: '#17151F', color: '#E8E6F2', fontFamily: 'ui-monospace, monospace', fontSize: 13, wordBreak: 'break-all', mb: 1 }}
          >
            {snippet}
          </Paper>
          <CopyButton done={copied === 'code'} onClick={() => copy('code', snippet)} label="Copy code" />
        </Section>
      )}

      {agent.visibility !== 'private' &&
        (agent.published ? (
          <Alert severity="success" sx={{ borderRadius: 2.5 }}>
            {agent.name || 'Your agent'} is live. Changes you save go live straight away.
          </Alert>
        ) : (
          <Box>
            <Button variant="contained" size="large" onClick={onPublish}>
              Publish agent
            </Button>
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
              You can unpublish at any time. Free plan: 100 conversations a month.
            </Typography>
          </Box>
        ))}
    </Stack>
  )
}

function CopyButton({ done, onClick, label = 'Copy' }: { done: boolean; onClick: () => void; label?: string }) {
  return (
    <Button variant="outlined" onClick={onClick} startIcon={done ? <CheckRounded /> : <ContentCopyRounded fontSize="small" />} sx={{ flexShrink: 0 }}>
      {done ? 'Copied' : label}
    </Button>
  )
}
