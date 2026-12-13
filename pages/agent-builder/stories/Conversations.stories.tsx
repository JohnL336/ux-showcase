import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { ConversationListItem, StatTiles, TeachDialog, Transcript } from '../Conversations.tsx'
import { initialAgents, initialConversations } from '../data.ts'
import type { Conversation } from '../data.ts'
import { inFrame, withTheme } from './withTheme.tsx'

const byId = (id: string) => initialConversations.find((c) => c.id === id)!
const agentFor = (c: Conversation) => initialAgents.find((r) => r.id === c.agentId)

// A transcript that keeps its own rating and "taught" state, so the buttons work in Storybook.
function TranscriptDemo({ start }: { start: Conversation }) {
  const [c, setC] = useState(start)
  return (
    <Box sx={{ height: 620, width: 720, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
      <Transcript
        conversation={c}
        agent={agentFor(c)}
        onRate={(rating) => setC({ ...c, rating })}
        onTeach={(_, answer) => setC({ ...c, taught: answer })}
        onOpenAgent={fn()}
      />
    </Box>
  )
}

const meta = {
  title: 'Agent Builder/Conversations/Transcript',
  component: TranscriptDemo,
  decorators: [withTheme],
  args: { start: byId('c2') },
  argTypes: { start: { control: false } },
} satisfies Meta<typeof TranscriptDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Answered: Story = {}
export const AgentDidNotKnow: Story = { args: { start: byId('c1') } }
export const RatedDown: Story = { args: { start: byId('c4') } }
export const AnswerTaught: Story = { args: { start: { ...byId('c1'), taught: 'Yes, we deliver to Headingley for €5.' } } }

export const ListItems: StoryObj = {
  decorators: [inFrame(340)],
  render: () => (
    <Box>
      {initialConversations.slice(0, 5).map((c, i) => (
        <ConversationListItem key={c.id} conversation={c} agent={agentFor(c)} selected={i === 1} onClick={fn()} />
      ))}
    </Box>
  ),
}

export const Stats: StoryObj = {
  decorators: [inFrame(900)],
  render: () => <StatTiles conversations={initialConversations} onShowAttention={fn()} />,
}

export const StatsAllClear: StoryObj = {
  decorators: [inFrame(900)],
  render: () => <StatTiles conversations={initialConversations.map((c) => ({ ...c, taught: 'done', rating: 'up' as const }))} />,
}

function TeachDemo() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <Button variant="contained" onClick={() => setOpen(true)}>
        Open teach dialog
      </Button>
      <TeachDialog open={open} question="Do you deliver cakes to Headingley?" agentName="Cake Order Assistant" onClose={() => setOpen(false)} onSave={() => setOpen(false)} />
    </>
  )
}

export const TeachTheAnswer: StoryObj = { render: () => <TeachDemo /> }
